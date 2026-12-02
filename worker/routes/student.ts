import { Hono } from 'hono';
import { z } from 'zod';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { createDb, type AppEnv } from '../db';
import {
  colleges,
  consents,
  futureProfiles,
  gameSessions,
  partners,
  players,
  referrals,
  scores,
} from '../db/schema';
import { getLeaderboardsData } from '../lib/leaderboards';
import { requirePlayer, type AppVariables } from '../lib/rbac';
import { COLLEGE_MIN_PARTICIPANTS } from '../../shared/types';

export const studentRoutes = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

studentRoutes.use('*', requirePlayer);

studentRoutes.get('/dashboard', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const playerRows = await db
    .select({
      player: players,
      college: colleges,
    })
    .from(players)
    .innerJoin(colleges, eq(players.collegeId, colleges.id))
    .where(eq(players.id, auth.sub))
    .limit(1);

  if (playerRows.length === 0) {
    return c.json({ error: 'Player not found' }, 404);
  }

  const { player, college } = playerRows[0];

  const sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, player.id))
    .limit(1);

  const scoreRows = await db
    .select()
    .from(scores)
    .where(eq(scores.playerId, player.id))
    .limit(1);

  const profileRows = await db
    .select()
    .from(futureProfiles)
    .where(eq(futureProfiles.playerId, player.id))
    .limit(1);

  const consentRows = await db
    .select()
    .from(consents)
    .where(eq(consents.playerId, player.id))
    .orderBy(desc(consents.consentedAt));

  const collegeFinishers = await db
    .select({ id: scores.id })
    .from(scores)
    .where(and(eq(scores.collegeId, college.id), eq(scores.isEligible, true)));

  const leaderboards = await getLeaderboardsData(db);
  const individualRank =
    leaderboards.individual.find((r) => r.playerId === player.id)?.rank ?? null;
  const collegeRank =
    leaderboards.colleges.find((r) => r.collegeId === college.id)?.rank ?? null;

  return c.json({
    player: {
      id: player.id,
      playerCode: player.playerCode,
      fullName: player.fullName,
      nickname: player.nickname,
      email: player.email,
      phone: player.phone,
      collegeId: college.id,
      collegeName: college.name,
      degree: player.degree,
      graduationYear: player.graduationYear,
      verificationStatus: player.verificationStatus,
    },
    collegeProgress: {
      completedCount: collegeFinishers.length,
      requiredCount: COLLEGE_MIN_PARTICIPANTS,
      qualified: collegeFinishers.length >= COLLEGE_MIN_PARTICIPANTS,
      collegeRank,
    },
    session: sessionRows[0] ?? null,
    score: scoreRows[0] ?? null,
    individualRank,
    profile: profileRows[0]
      ? {
          archetypeTitle: profileRows[0].archetypeTitle,
          archetypeCode: profileRows[0].archetypeCode,
          summary: profileRows[0].summary,
          traits: JSON.parse(profileRows[0].traitsJson),
          recommendedTracks: JSON.parse(profileRows[0].recommendedTracksJson),
          certificateCode: profileRows[0].certificateCode,
        }
      : null,
    latestConsent: consentRows[0] ?? null,
    allConsents: consentRows,
  });
});

studentRoutes.get('/consent/partners', async (c) => {
  const scope = c.req.query('scope') || 'both';
  const db = createDb(c.env.DB);
  const allActive = await db.select().from(partners).where(eq(partners.isActive, true));

  const filtered =
    scope === 'none'
      ? []
      : scope === 'both'
        ? allActive
        : allActive.filter((p) => p.regionScope === scope || p.regionScope === 'both');

  return c.json({ partners: filtered });
});

const consentSchema = z.object({
  interestScope: z.enum(['india', 'international', 'both', 'none']),
  partnerIds: z.array(z.string()).default([]),
  permittedFields: z
    .array(z.enum(['fullName', 'email', 'phone', 'college', 'totalScore', 'futureProfile']))
    .default([]),
  explicitPermission: z.boolean(),
});

studentRoutes.post('/consent', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid consent payload.' }, 400);
  }

  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);
  const data = parsed.data;
  const now = new Date().toISOString();

  if (data.interestScope === 'none' || !data.explicitPermission) {
    const consentId = `cns_${nanoid(12)}`;
    await db.insert(consents).values({
      id: consentId,
      playerId: auth.sub,
      interestScope: 'none',
      partnerId: null,
      intendedContactMethodShown: 'No contact requested',
      permittedFieldsJson: JSON.stringify([]),
      consentGiven: false,
      consentedAt: now,
      withdrawnAt: null,
    });
    return c.json({
      ok: true,
      consentGiven: false,
      message: 'Preference saved: No partner follow-up. Your rank, certificate, and prize eligibility remain unaffected.',
    });
  }

  if (data.partnerIds.length === 0 || data.permittedFields.length === 0) {
    return c.json(
      { error: 'Please select at least one disclosed partner and at least one field to share.' },
      400
    );
  }

  const chosenPartners = await db
    .select()
    .from(partners)
    .where(and(inArray(partners.id, data.partnerIds), eq(partners.isActive, true)));

  if (chosenPartners.length === 0) {
    return c.json({ error: 'Selected partner(s) not found.' }, 400);
  }

  const createdIds: string[] = [];
  for (const partner of chosenPartners) {
    const consentId = `cns_${nanoid(12)}`;
    await db.insert(consents).values({
      id: consentId,
      playerId: auth.sub,
      interestScope: data.interestScope,
      partnerId: partner.id,
      intendedContactMethodShown: partner.intendedContactMethod,
      permittedFieldsJson: JSON.stringify(data.permittedFields),
      consentGiven: true,
      consentedAt: now,
      withdrawnAt: null,
    });
    await db.insert(referrals).values({
      id: `ref_${nanoid(12)}`,
      consentId,
      playerId: auth.sub,
      partnerId: partner.id,
      status: 'pending',
      notes: 'Student explicitly opted in after Future Profile reveal.',
      updatedByAdminId: null,
      createdAt: now,
      updatedAt: now,
    });
    createdIds.push(consentId);
  }

  return c.json({
    ok: true,
    consentGiven: true,
    consentIds: createdIds,
    message: 'Your explicit consent and permitted fields have been recorded.',
  });
});

studentRoutes.post('/consent/withdraw', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);
  const now = new Date().toISOString();

  await db
    .update(consents)
    .set({ consentGiven: false, withdrawnAt: now })
    .where(and(eq(consents.playerId, auth.sub), eq(consents.consentGiven, true)));

  await db
    .update(referrals)
    .set({ status: 'withdrawn', updatedAt: now, notes: 'Withdrawn by student.' })
    .where(eq(referrals.playerId, auth.sub));

  return c.json({ ok: true, message: 'All partner permissions withdrawn and enquiries closed.' });
});

studentRoutes.get('/certificate', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const rows = await db
    .select({
      playerCode: players.playerCode,
      fullName: players.fullName,
      nickname: players.nickname,
      collegeName: colleges.name,
      totalScore: scores.totalScore,
      level1Score: scores.level1Score,
      level2Score: scores.level2Score,
      level3Score: scores.level3Score,
      level4Score: scores.level4Score,
      level5Score: scores.level5Score,
      calculatedAt: scores.calculatedAt,
      archetypeTitle: futureProfiles.archetypeTitle,
      archetypeCode: futureProfiles.archetypeCode,
      certificateCode: futureProfiles.certificateCode,
    })
    .from(futureProfiles)
    .innerJoin(players, eq(futureProfiles.playerId, players.id))
    .innerJoin(colleges, eq(players.collegeId, colleges.id))
    .innerJoin(scores, eq(futureProfiles.sessionId, scores.sessionId))
    .where(eq(players.id, auth.sub))
    .limit(1);

  if (rows.length === 0) {
    return c.json({ error: 'Complete all five levels to unlock your certificate.' }, 404);
  }

  const leaderboards = await getLeaderboardsData(db);
  const nationalRank =
    leaderboards.individual.find((r) => r.playerId === auth.sub)?.rank ?? null;

  return c.json({
    certificate: {
      ...rows[0],
      nationalRank,
      totalFinishers: leaderboards.stats.totalFinishers,
    },
  });
});
