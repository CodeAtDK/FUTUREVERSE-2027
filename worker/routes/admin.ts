import { Hono } from 'hono';
import { z } from 'zod';
import { and, asc, count, desc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { createDb, type AppEnv } from '../db';
import {
  adminUsers,
  colleges,
  consents,
  futureProfiles,
  gameSessions,
  partners,
  players,
  prizes,
  questions,
  referrals,
  scores,
} from '../db/schema';
import { hashPassword, normalizeCollegeName, signJwt, verifyPassword } from '../lib/crypto';
import { getLeaderboardsData } from '../lib/leaderboards';
import {
  ADMIN_COOKIE_NAME,
  clearAuthCookie,
  getJwtSecret,
  requireAdmin,
  setAuthCookie,
  type AppVariables,
} from '../lib/rbac';

export const adminRoutes = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

adminRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = z
    .object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) })
    .safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Valid email and password required.' }, 400);
  }

  const db = createDb(c.env.DB);
  const rows = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, parsed.data.email))
    .limit(1);

  if (rows.length === 0 || !rows[0].isActive) {
    return c.json({ error: 'Invalid admin credentials.' }, 401);
  }

  const admin = rows[0];
  const valid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!valid) {
    return c.json({ error: 'Invalid admin credentials.' }, 401);
  }

  const now = new Date().toISOString();
  await db.update(adminUsers).set({ lastLoginAt: now }).where(eq(adminUsers.id, admin.id));

  const token = await signJwt(
    { sub: admin.id, kind: 'admin', role: admin.role, email: admin.email },
    getJwtSecret(c.env)
  );
  setAuthCookie(c, ADMIN_COOKIE_NAME, token);

  return c.json({
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

adminRoutes.post('/logout', (c) => {
  clearAuthCookie(c, ADMIN_COOKIE_NAME);
  return c.json({ ok: true });
});

adminRoutes.get('/me', requireAdmin(), async (c) => {
  const auth = c.get('adminAuth')!;
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
    })
    .from(adminUsers)
    .where(eq(adminUsers.id, auth.sub))
    .limit(1);

  if (rows.length === 0 || !rows[0].isActive) {
    return c.json({ error: 'Admin account unavailable' }, 401);
  }
  return c.json({ admin: rows[0] });
});

adminRoutes.get('/analytics', requireAdmin(), async (c) => {
  const db = createDb(c.env.DB);
  const totalPlayers = (await db.select({ total: count() }).from(players))[0]?.total ?? 0;
  const totalSessions = (await db.select({ total: count() }).from(gameSessions))[0]?.total ?? 0;
  const completedSessions =
    (
      await db
        .select({ total: count() })
        .from(gameSessions)
        .where(eq(gameSessions.status, 'completed'))
    )[0]?.total ?? 0;

  const totalColleges = (await db.select({ total: count() }).from(colleges))[0]?.total ?? 0;

  const allConsents = await db
    .select({
      interestScope: consents.interestScope,
      consentGiven: consents.consentGiven,
    })
    .from(consents);

  const preferenceStats = {
    india: 0,
    international: 0,
    both: 0,
    none: 0,
    explicitConsents: 0,
  };
  for (const row of allConsents) {
    if (row.interestScope === 'india') preferenceStats.india++;
    else if (row.interestScope === 'international') preferenceStats.international++;
    else if (row.interestScope === 'both') preferenceStats.both++;
    else preferenceStats.none++;
    if (row.consentGiven) preferenceStats.explicitConsents++;
  }

  const allSessions = await db
    .select({ currentLevel: gameSessions.currentLevel, status: gameSessions.status })
    .from(gameSessions);

  const levelFunnel = {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0,
    level5: 0,
    completed: completedSessions,
  };
  for (const s of allSessions) {
    if (s.currentLevel >= 1) levelFunnel.level1++;
    if (s.currentLevel >= 2) levelFunnel.level2++;
    if (s.currentLevel >= 3) levelFunnel.level3++;
    if (s.currentLevel >= 4) levelFunnel.level4++;
    if (s.currentLevel >= 5) levelFunnel.level5++;
  }

  const allProfiles = await db
    .select({
      higherEdPlan: futureProfiles.higherEdPlan,
      studyDestination: futureProfiles.studyDestination,
    })
    .from(futureProfiles);

  const launchpadStats = {
    totalCaptured: 0,
    india: 0,
    abroad: 0,
    both: 0,
    undecided: 0,
    byPlan: {} as Record<string, number>,
  };
  for (const p of allProfiles) {
    if (!p.studyDestination && !p.higherEdPlan) continue;
    launchpadStats.totalCaptured++;
    if (p.studyDestination === 'india') launchpadStats.india++;
    else if (p.studyDestination === 'abroad') launchpadStats.abroad++;
    else if (p.studyDestination === 'both') launchpadStats.both++;
    else launchpadStats.undecided++;

    if (p.higherEdPlan) {
      launchpadStats.byPlan[p.higherEdPlan] = (launchpadStats.byPlan[p.higherEdPlan] ?? 0) + 1;
    }
  }

  return c.json({
    overview: {
      totalPlayers,
      totalSessions,
      completedSessions,
      completionRate:
        totalPlayers > 0 ? Math.round((completedSessions / totalPlayers) * 100) : 0,
      totalColleges,
    },
    levelFunnel,
    preferenceStats,
    launchpadStats,
  });
});

// Competition Manager + Super Admin: Rankings & Winner Verification
adminRoutes.get(
  '/rankings',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const data = await getLeaderboardsData(db);
    const playerVerificationRows = await db
      .select({
        id: players.id,
        fullName: players.fullName,
        email: players.email,
        phone: players.phone,
        verificationStatus: players.verificationStatus,
      })
      .from(players);
    const verificationMap = new Map(playerVerificationRows.map((p) => [p.id, p]));

    const enrichedIndividual = data.individual.map((row) => ({
      ...row,
      fullName: verificationMap.get(row.playerId)?.fullName ?? row.nickname,
      email: verificationMap.get(row.playerId)?.email ?? '',
      phone: verificationMap.get(row.playerId)?.phone ?? '',
      verificationStatus:
        verificationMap.get(row.playerId)?.verificationStatus ?? 'pending',
    }));

    return c.json({
      ...data,
      individual: enrichedIndividual,
    });
  }
);

adminRoutes.post(
  '/winners/:playerId/verify',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const playerId = c.req.param('playerId');
    if (!playerId) return c.json({ error: 'Missing playerId' }, 400);
    const body = await c.req.json().catch(() => null);
    const parsed = z
      .object({
        verificationStatus: z.enum(['pending', 'verified', 'disqualified']),
        isEligible: z.boolean().optional(),
      })
      .safeParse(body);

    if (!parsed.success) return c.json({ error: 'Invalid verification status' }, 400);

    const db = createDb(c.env.DB);
    await db
      .update(players)
      .set({ verificationStatus: parsed.data.verificationStatus })
      .where(eq(players.id, playerId));

    const eligibleFlag =
      parsed.data.isEligible ?? parsed.data.verificationStatus !== 'disqualified';
    await db
      .update(scores)
      .set({ isEligible: eligibleFlag })
      .where(eq(scores.playerId, playerId));

    return c.json({ ok: true });
  }
);

// Question Management (Super Admin & Competition Manager)
adminRoutes.get(
  '/questions',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const rows = await db
      .select()
      .from(questions)
      .orderBy(asc(questions.level), asc(questions.orderIndex));
    return c.json({
      questions: rows.map((q) => ({
        ...q,
        options: JSON.parse(q.optionsJson),
      })),
    });
  }
);

const questionBodySchema = z.object({
  level: z.coerce.number().int().min(1).max(5),
  type: z.enum(['avatar', 'world', 'decision', 'mcq_timed', 'mission']),
  prompt: z.string().min(3),
  scenarioContext: z.string().nullable().optional(),
  timeLimitSeconds: z.coerce.number().int().min(5).max(120).nullable().optional(),
  orderIndex: z.coerce.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        description: z.string().optional(),
        tag: z.string().optional(),
        points: z.coerce.number().int().min(0).max(30),
        isCorrect: z.boolean().optional(),
      })
    )
    .min(2),
});

adminRoutes.post(
  '/questions',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = questionBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid question payload' }, 400);

    const db = createDb(c.env.DB);
    const id = `q_l${parsed.data.level}_${nanoid(8)}`;
    await db.insert(questions).values({
      id,
      level: parsed.data.level,
      type: parsed.data.type,
      prompt: parsed.data.prompt,
      scenarioContext: parsed.data.scenarioContext ?? null,
      optionsJson: JSON.stringify(parsed.data.options),
      timeLimitSeconds: parsed.data.timeLimitSeconds ?? null,
      isActive: parsed.data.isActive,
      orderIndex: parsed.data.orderIndex,
      createdAt: new Date().toISOString(),
    });
    return c.json({ ok: true, id }, 201);
  }
);

adminRoutes.patch(
  '/questions/:id',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const id = c.req.param('id');
    if (!id) return c.json({ error: 'Missing question id' }, 400);
    const body = await c.req.json().catch(() => null);
    const parsed = questionBodySchema.partial().safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid update payload' }, 400);

    const db = createDb(c.env.DB);
    const updates: Record<string, unknown> = {};
    if (parsed.data.prompt !== undefined) updates.prompt = parsed.data.prompt;
    if (parsed.data.scenarioContext !== undefined)
      updates.scenarioContext = parsed.data.scenarioContext;
    if (parsed.data.timeLimitSeconds !== undefined)
      updates.timeLimitSeconds = parsed.data.timeLimitSeconds;
    if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
    if (parsed.data.orderIndex !== undefined) updates.orderIndex = parsed.data.orderIndex;
    if (parsed.data.options !== undefined)
      updates.optionsJson = JSON.stringify(parsed.data.options);

    await db.update(questions).set(updates).where(eq(questions.id, id));
    return c.json({ ok: true });
  }
);

// Colleges & Prizes Management (Super Admin & Competition Manager)
adminRoutes.get(
  '/colleges',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const allColleges = await db.select().from(colleges).orderBy(asc(colleges.name));
    const allPlayers = await db.select({ collegeId: players.collegeId }).from(players);
    const allScores = await db
      .select({ collegeId: scores.collegeId, totalScore: scores.totalScore })
      .from(scores);

    const playerCounts = new Map<string, number>();
    for (const p of allPlayers) {
      playerCounts.set(p.collegeId, (playerCounts.get(p.collegeId) ?? 0) + 1);
    }
    const finisherCounts = new Map<string, number>();
    for (const s of allScores) {
      finisherCounts.set(s.collegeId, (finisherCounts.get(s.collegeId) ?? 0) + 1);
    }

    return c.json({
      colleges: allColleges.map((col) => ({
        ...col,
        registeredCount: playerCounts.get(col.id) ?? 0,
        completedCount: finisherCounts.get(col.id) ?? 0,
      })),
    });
  }
);

adminRoutes.post(
  '/colleges/:id/verify',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const id = c.req.param('id');
    if (!id) return c.json({ error: 'Missing college id' }, 400);
    const body = await c.req.json().catch(() => null);
    const isVerified = Boolean(body?.isVerified ?? true);
    const db = createDb(c.env.DB);
    await db.update(colleges).set({ isVerified }).where(eq(colleges.id, id));
    return c.json({ ok: true });
  }
);

adminRoutes.post(
  '/colleges',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = z
      .object({
        name: z.string().min(2),
        city: z.string().min(2),
        state: z.string().min(2),
      })
      .safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid college payload' }, 400);
    const db = createDb(c.env.DB);
    const id = `col_${nanoid(8)}`;
    await db.insert(colleges).values({
      id,
      name: parsed.data.name,
      normalizedName: normalizeCollegeName(parsed.data.name),
      city: parsed.data.city,
      state: parsed.data.state,
      isVerified: true,
      createdAt: new Date().toISOString(),
    });
    return c.json({ ok: true, id }, 201);
  }
);

adminRoutes.get(
  '/prizes',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const rows = await db.select().from(prizes);
    return c.json({ prizes: rows });
  }
);

adminRoutes.patch(
  '/prizes/:id',
  requireAdmin(['super_admin', 'competition_manager']),
  async (c) => {
    const id = c.req.param('id');
    if (!id) return c.json({ error: 'Missing prize id' }, 400);
    const auth = c.get('adminAuth')!;
    const body = await c.req.json().catch(() => null);
    const parsed = z
      .object({
        verificationStatus: z.enum(['pending', 'verified', 'disbursed', 'rejected']).optional(),
        winnerPlayerId: z.string().nullable().optional(),
        winnerCollegeId: z.string().nullable().optional(),
        notes: z.string().max(300).nullable().optional(),
        rewardDescription: z.string().min(2).optional(),
      })
      .safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid prize update' }, 400);

    const db = createDb(c.env.DB);
    await db
      .update(prizes)
      .set({
        ...parsed.data,
        verifiedByAdminId: auth.sub,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(prizes.id, id));
    return c.json({ ok: true });
  }
);

// Lead Manager + Super Admin ONLY: Partners, Consented Enquiries, Referrals & Consent Audit Logs
adminRoutes.get(
  '/partners',
  requireAdmin(['super_admin', 'lead_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const rows = await db.select().from(partners).orderBy(asc(partners.name));
    return c.json({ partners: rows });
  }
);

adminRoutes.post(
  '/partners',
  requireAdmin(['super_admin', 'lead_manager']),
  async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = z
      .object({
        name: z.string().min(2),
        regionScope: z.enum(['india', 'international', 'both']),
        intendedContactMethod: z.string().min(5),
        privacySummary: z.string().min(5),
        websiteUrl: z.string().optional(),
      })
      .safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid partner payload' }, 400);
    const db = createDb(c.env.DB);
    const id = `prt_${nanoid(8)}`;
    await db.insert(partners).values({
      id,
      name: parsed.data.name,
      regionScope: parsed.data.regionScope,
      intendedContactMethod: parsed.data.intendedContactMethod,
      privacySummary: parsed.data.privacySummary,
      websiteUrl: parsed.data.websiteUrl ?? null,
      isActive: true,
      createdAt: new Date().toISOString(),
    });
    return c.json({ ok: true, id }, 201);
  }
);

adminRoutes.patch(
  '/partners/:id',
  requireAdmin(['super_admin', 'lead_manager']),
  async (c) => {
    const id = c.req.param('id');
    if (!id) return c.json({ error: 'Missing partner id' }, 400);
    const body = await c.req.json().catch(() => null);
    const db = createDb(c.env.DB);
    const updates: Record<string, unknown> = {};
    if (typeof body?.isActive === 'boolean') updates.isActive = body.isActive;
    if (typeof body?.intendedContactMethod === 'string')
      updates.intendedContactMethod = body.intendedContactMethod;
    await db.update(partners).set(updates).where(eq(partners.id, id));
    return c.json({ ok: true });
  }
);

// Strictly returns ONLY consented leads (consentGiven === true) and filters student fields by permittedFieldsJson
adminRoutes.get(
  '/leads',
  requireAdmin(['super_admin', 'lead_manager']),
  async (c) => {
    const db = createDb(c.env.DB);
    const rows = await db
      .select({
        referralId: referrals.id,
        referralStatus: referrals.status,
        referralNotes: referrals.notes,
        updatedAt: referrals.updatedAt,
        consentId: consents.id,
        interestScope: consents.interestScope,
        intendedContactMethodShown: consents.intendedContactMethodShown,
        permittedFieldsJson: consents.permittedFieldsJson,
        consentedAt: consents.consentedAt,
        partnerId: partners.id,
        partnerName: partners.name,
        playerCode: players.playerCode,
        fullName: players.fullName,
        email: players.email,
        phone: players.phone,
        collegeName: colleges.name,
        totalScore: scores.totalScore,
        archetypeTitle: futureProfiles.archetypeTitle,
        higherEdPlan: futureProfiles.higherEdPlan,
        studyDestination: futureProfiles.studyDestination,
        dreamIndiaUniversity: futureProfiles.dreamIndiaUniversity,
        dreamAbroadCountry: futureProfiles.dreamAbroadCountry,
        dreamAbroadUniversity: futureProfiles.dreamAbroadUniversity,
      })
      .from(referrals)
      .innerJoin(consents, eq(referrals.consentId, consents.id))
      .innerJoin(partners, eq(referrals.partnerId, partners.id))
      .innerJoin(players, eq(referrals.playerId, players.id))
      .innerJoin(colleges, eq(players.collegeId, colleges.id))
      .leftJoin(scores, eq(players.id, scores.playerId))
      .leftJoin(futureProfiles, eq(players.id, futureProfiles.playerId))
      .where(eq(consents.consentGiven, true))
      .orderBy(desc(consents.consentedAt));

    const leads = rows.map((r) => {
      const permitted = new Set(JSON.parse(r.permittedFieldsJson) as string[]);
      return {
        referralId: r.referralId,
        referralStatus: r.referralStatus,
        referralNotes: r.referralNotes,
        updatedAt: r.updatedAt,
        consentId: r.consentId,
        interestScope: r.interestScope,
        intendedContactMethodShown: r.intendedContactMethodShown,
        permittedFields: Array.from(permitted),
        consentedAt: r.consentedAt,
        partnerId: r.partnerId,
        partnerName: r.partnerName,
        playerCode: r.playerCode,
        fullName: permitted.has('fullName') ? r.fullName : '[Not permitted]',
        email: permitted.has('email') ? r.email : '[Not permitted]',
        phone: permitted.has('phone') ? r.phone : '[Not permitted]',
        collegeName: permitted.has('college') ? r.collegeName : '[Not permitted]',
        totalScore: permitted.has('totalScore') ? r.totalScore : null,
        archetypeTitle: permitted.has('futureProfile') ? r.archetypeTitle : null,
        higherEdPlan: permitted.has('futureProfile') ? r.higherEdPlan : null,
        studyDestination: permitted.has('futureProfile') ? r.studyDestination : null,
        dreamIndiaUniversity: permitted.has('futureProfile') ? r.dreamIndiaUniversity : null,
        dreamAbroadCountry: permitted.has('futureProfile') ? r.dreamAbroadCountry : null,
        dreamAbroadUniversity: permitted.has('futureProfile') ? r.dreamAbroadUniversity : null,
      };
    });

    const consentAudit = await db
      .select({
        id: consents.id,
        playerCode: players.playerCode,
        interestScope: consents.interestScope,
        partnerId: consents.partnerId,
        intendedContactMethodShown: consents.intendedContactMethodShown,
        permittedFieldsJson: consents.permittedFieldsJson,
        consentGiven: consents.consentGiven,
        consentedAt: consents.consentedAt,
        withdrawnAt: consents.withdrawnAt,
      })
      .from(consents)
      .innerJoin(players, eq(consents.playerId, players.id))
      .orderBy(desc(consents.consentedAt));

    return c.json({ leads, consentAudit });
  }
);

adminRoutes.patch(
  '/referrals/:id',
  requireAdmin(['super_admin', 'lead_manager']),
  async (c) => {
    const id = c.req.param('id');
    if (!id) return c.json({ error: 'Missing referral id' }, 400);
    const auth = c.get('adminAuth')!;
    const body = await c.req.json().catch(() => null);
    const parsed = z
      .object({
        status: z.enum(['pending', 'sent', 'contacted', 'enrolled', 'withdrawn']),
        notes: z.string().max(400).optional(),
      })
      .safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid referral update' }, 400);

    const db = createDb(c.env.DB);
    await db
      .update(referrals)
      .set({
        status: parsed.data.status,
        notes: parsed.data.notes ?? null,
        updatedByAdminId: auth.sub,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(referrals.id, id));
    return c.json({ ok: true });
  }
);

// Super Admin ONLY: Admin Users Management
adminRoutes.get('/users', requireAdmin(['super_admin']), async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
      lastLoginAt: adminUsers.lastLoginAt,
      createdAt: adminUsers.createdAt,
    })
    .from(adminUsers);
  return c.json({ users: rows });
});

adminRoutes.post('/users', requireAdmin(['super_admin']), async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = z
    .object({
      name: z.string().min(2),
      email: z.string().trim().toLowerCase().email(),
      password: z.string().min(8),
      role: z.enum(['super_admin', 'competition_manager', 'lead_manager']),
    })
    .safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid admin user payload' }, 400);

  const db = createDb(c.env.DB);
  const existing = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, parsed.data.email))
    .limit(1);
  if (existing.length > 0) return c.json({ error: 'Email already exists' }, 409);

  const id = `adm_${nanoid(8)}`;
  await db.insert(adminUsers).values({
    id,
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: await hashPassword(parsed.data.password),
    role: parsed.data.role,
    isActive: true,
    createdAt: new Date().toISOString(),
  });
  return c.json({ ok: true, id }, 201);
});

function escapeCsvCell(val: unknown): string {
  let str = val === null || val === undefined ? '' : String(val);
  // Prevent CSV formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return lines.join('\n');
}

adminRoutes.get('/reports/:type', requireAdmin(), async (c) => {
  const type = c.req.param('type');
  const auth = c.get('adminAuth')!;
  const db = createDb(c.env.DB);

  if (type === 'individual_rankings' || type === 'college_rankings') {
    if (auth.role === 'lead_manager') {
      return c.json({ error: 'Lead Manager cannot export competition rankings.' }, 403);
    }
    const data = await getLeaderboardsData(db);
    if (type === 'individual_rankings') {
      const csv = toCsv(
        ['Rank', 'Player ID', 'Nickname', 'College', 'Score', 'Duration (s)'],
        data.individual.map((r) => [
          r.rank,
          r.playerCode,
          r.nickname,
          r.collegeName,
          r.totalScore,
          r.durationSeconds,
        ])
      );
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="futureverse-individual-rankings.csv"',
        },
      });
    } else {
      const csv = toCsv(
        ['Rank', 'College', 'City', 'Participants', 'Avg Top 20', 'Top Score', 'Qualified'],
        data.colleges.map((r) => [
          r.rank,
          r.collegeName,
          r.city,
          r.participantCount,
          r.top20Average,
          r.topScore,
          r.qualified ? 'Yes' : 'No',
        ])
      );
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="futureverse-college-rankings.csv"',
        },
      });
    }
  }

  if (type === 'consented_leads') {
    if (auth.role === 'competition_manager') {
      return c.json({ error: 'Competition Manager cannot export consented leads.' }, 403);
    }
    const rows = await db
      .select({
        referralId: referrals.id,
        status: referrals.status,
        partnerName: partners.name,
        consentedAt: consents.consentedAt,
        permittedFieldsJson: consents.permittedFieldsJson,
        playerCode: players.playerCode,
        fullName: players.fullName,
        email: players.email,
        phone: players.phone,
        collegeName: colleges.name,
        higherEdPlan: futureProfiles.higherEdPlan,
        studyDestination: futureProfiles.studyDestination,
        dreamIndiaUniversity: futureProfiles.dreamIndiaUniversity,
        dreamAbroadCountry: futureProfiles.dreamAbroadCountry,
        dreamAbroadUniversity: futureProfiles.dreamAbroadUniversity,
      })
      .from(referrals)
      .innerJoin(consents, eq(referrals.consentId, consents.id))
      .innerJoin(partners, eq(referrals.partnerId, partners.id))
      .innerJoin(players, eq(referrals.playerId, players.id))
      .innerJoin(colleges, eq(players.collegeId, colleges.id))
      .leftJoin(futureProfiles, eq(players.id, futureProfiles.playerId))
      .where(and(eq(consents.consentGiven, true)));

    const csv = toCsv(
      [
        'Referral ID',
        'Player ID',
        'Partner',
        'Status',
        'Consented At',
        'Name',
        'Email',
        'Phone',
        'College',
        'Higher Ed Plan',
        'Study Destination',
        'Dream India University',
        'Dream Abroad Country',
        'Dream Abroad University',
      ],
      rows.map((r) => {
        const permitted = new Set(JSON.parse(r.permittedFieldsJson) as string[]);
        const allowProfile = permitted.has('futureProfile');
        return [
          r.referralId,
          r.playerCode,
          r.partnerName,
          r.status,
          r.consentedAt,
          permitted.has('fullName') ? r.fullName : '[Not permitted]',
          permitted.has('email') ? r.email : '[Not permitted]',
          permitted.has('phone') ? r.phone : '[Not permitted]',
          permitted.has('college') ? r.collegeName : '[Not permitted]',
          allowProfile ? (r.higherEdPlan ?? '') : '[Not permitted]',
          allowProfile ? (r.studyDestination ?? '') : '[Not permitted]',
          allowProfile ? (r.dreamIndiaUniversity ?? '') : '[Not permitted]',
          allowProfile ? (r.dreamAbroadCountry ?? '') : '[Not permitted]',
          allowProfile ? (r.dreamAbroadUniversity ?? '') : '[Not permitted]',
        ];
      })
    );
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="futureverse-consented-leads.csv"',
      },
    });
  }

  if (type === 'career_insights') {
    if (auth.role !== 'super_admin') {
      return c.json({ error: 'Only Super Admin can export career insights.' }, 403);
    }
    const rows = await db
      .select({
        playerCode: players.playerCode,
        collegeName: colleges.name,
        degree: players.degree,
        graduationYear: players.graduationYear,
        archetypeTitle: futureProfiles.archetypeTitle,
        higherEdPlan: futureProfiles.higherEdPlan,
        studyDestination: futureProfiles.studyDestination,
        dreamIndiaUniversity: futureProfiles.dreamIndiaUniversity,
        dreamAbroadCountry: futureProfiles.dreamAbroadCountry,
        dreamAbroadUniversity: futureProfiles.dreamAbroadUniversity,
      })
      .from(futureProfiles)
      .innerJoin(players, eq(futureProfiles.playerId, players.id))
      .innerJoin(colleges, eq(players.collegeId, colleges.id))
      .orderBy(desc(futureProfiles.createdAt));

    const csv = toCsv(
      [
        'Player ID',
        'College',
        'Degree',
        'Graduation Year',
        'Archetype',
        'Higher Ed Plan',
        'Study Destination',
        'Dream India University',
        'Dream Abroad Country',
        'Dream Abroad University',
      ],
      rows.map((r) => [
        r.playerCode,
        r.collegeName,
        r.degree,
        r.graduationYear,
        r.archetypeTitle,
        r.higherEdPlan ?? '',
        r.studyDestination ?? '',
        r.dreamIndiaUniversity ?? '',
        r.dreamAbroadCountry ?? '',
        r.dreamAbroadUniversity ?? '',
      ])
    );
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="futureverse-career-insights.csv"',
      },
    });
  }

  return c.json({ error: 'Unknown report type' }, 400);
});
