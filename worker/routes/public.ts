import { Hono } from 'hono';
import { asc, eq } from 'drizzle-orm';
import { createDb, type AppEnv } from '../db';
import { colleges, futureProfiles, players, prizes, scores } from '../db/schema';
import { getLeaderboardsData } from '../lib/leaderboards';
import type { AppVariables } from '../lib/rbac';

export const publicRoutes = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

publicRoutes.get('/health', (c) => {
  return c.json({ ok: true, service: 'futureverse-2027' });
});

publicRoutes.get('/colleges', async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      id: colleges.id,
      name: colleges.name,
      city: colleges.city,
      state: colleges.state,
      isVerified: colleges.isVerified,
    })
    .from(colleges)
    .orderBy(asc(colleges.name));

  c.header('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
  return c.json({ colleges: rows });
});

publicRoutes.get('/leaderboards', async (c) => {
  const db = createDb(c.env.DB);
  const data = await getLeaderboardsData(db);
  c.header('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');
  return c.json(data);
});

publicRoutes.get('/prizes', async (c) => {
  const db = createDb(c.env.DB);
  const rows = await db.select().from(prizes);
  c.header('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=180');
  return c.json({ prizes: rows });
});

publicRoutes.get('/verify/:code', async (c) => {
  const code = c.req.param('code').trim().toUpperCase();
  const db = createDb(c.env.DB);

  const rows = await db
    .select({
      certificateCode: futureProfiles.certificateCode,
      archetypeTitle: futureProfiles.archetypeTitle,
      archetypeCode: futureProfiles.archetypeCode,
      createdAt: futureProfiles.createdAt,
      playerCode: players.playerCode,
      fullName: players.fullName,
      nickname: players.nickname,
      collegeName: colleges.name,
      totalScore: scores.totalScore,
      isEligible: scores.isEligible,
    })
    .from(futureProfiles)
    .innerJoin(players, eq(futureProfiles.playerId, players.id))
    .innerJoin(colleges, eq(players.collegeId, colleges.id))
    .innerJoin(scores, eq(futureProfiles.sessionId, scores.sessionId))
    .where(eq(futureProfiles.certificateCode, code))
    .limit(1);

  if (rows.length === 0) {
    return c.json({ valid: false, error: 'Certificate not found.' }, 404);
  }

  return c.json({ valid: true, certificate: rows[0] });
});
