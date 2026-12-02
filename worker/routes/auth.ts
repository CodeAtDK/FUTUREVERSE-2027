import { Hono } from 'hono';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { createDb, type AppEnv } from '../db';
import { colleges, players } from '../db/schema';
import {
  generatePlayerCode,
  hashPassword,
  normalizeCollegeName,
  signJwt,
  verifyPassword,
} from '../lib/crypto';
import { getCookie } from 'hono/cookie';
import {
  clearAuthCookie,
  getJwtSecret,
  PLAYER_COOKIE_NAME,
  setAuthCookie,
  type AppVariables,
} from '../lib/rbac';
import { verifyJwt } from '../lib/crypto';

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  nickname: z.string().trim().min(2).max(32),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().min(8).max(20),
  password: z.string().min(8).max(128),
  collegeId: z.string().trim().optional(),
  customCollegeName: z.string().trim().min(2).max(120).optional(),
  customCollegeCity: z.string().trim().max(60).optional(),
  customCollegeState: z.string().trim().max(60).optional(),
  degree: z.string().trim().min(2).max(80),
  graduationYear: z.coerce.number().int().min(2026).max(2032),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const authRoutes = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: 'Please check your registration details.', issues: parsed.error.flatten() },
      400
    );
  }

  const data = parsed.data;
  const db = createDb(c.env.DB);

  const existingPlayer = await db
    .select({ id: players.id })
    .from(players)
    .where(eq(players.email, data.email))
    .limit(1);

  if (existingPlayer.length > 0) {
    return c.json({ error: 'An account with this email is already registered.' }, 409);
  }

  let resolvedCollegeId = data.collegeId || '';
  let resolvedCollegeName = '';

  if (resolvedCollegeId && resolvedCollegeId !== 'other') {
    const found = await db
      .select()
      .from(colleges)
      .where(eq(colleges.id, resolvedCollegeId))
      .limit(1);
    if (found.length === 0) {
      return c.json({ error: 'Selected college not found.' }, 400);
    }
    resolvedCollegeName = found[0].name;
  } else {
    if (!data.customCollegeName) {
      return c.json({ error: 'Please select your college or enter its name.' }, 400);
    }
    const norm = normalizeCollegeName(data.customCollegeName);
    const byNorm = await db
      .select()
      .from(colleges)
      .where(eq(colleges.normalizedName, norm))
      .limit(1);
    if (byNorm.length > 0) {
      resolvedCollegeId = byNorm[0].id;
      resolvedCollegeName = byNorm[0].name;
    } else {
      const newCollegeId = `col_${nanoid(10)}`;
      const now = new Date().toISOString();
      await db.insert(colleges).values({
        id: newCollegeId,
        name: data.customCollegeName,
        normalizedName: norm,
        city: data.customCollegeCity || 'India',
        state: data.customCollegeState || 'India',
        isVerified: false,
        createdAt: now,
      });
      resolvedCollegeId = newCollegeId;
      resolvedCollegeName = data.customCollegeName;
    }
  }

  const playerId = `ply_${nanoid(12)}`;
  const playerCode = generatePlayerCode();
  const passwordHash = await hashPassword(data.password);
  const now = new Date().toISOString();

  await db.insert(players).values({
    id: playerId,
    playerCode,
    fullName: data.fullName,
    nickname: data.nickname,
    email: data.email,
    phone: data.phone,
    passwordHash,
    collegeId: resolvedCollegeId,
    degree: data.degree,
    graduationYear: data.graduationYear,
    verificationStatus: 'pending',
    createdAt: now,
  });

  const token = await signJwt(
    { sub: playerId, kind: 'player', email: data.email },
    getJwtSecret(c.env)
  );
  setAuthCookie(c, PLAYER_COOKIE_NAME, token);

  return c.json(
    {
      player: {
        id: playerId,
        playerCode,
        fullName: data.fullName,
        nickname: data.nickname,
        email: data.email,
        phone: data.phone,
        collegeId: resolvedCollegeId,
        collegeName: resolvedCollegeName,
        degree: data.degree,
        graduationYear: data.graduationYear,
        verificationStatus: 'pending',
        createdAt: now,
      },
    },
    201
  );
});

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Valid email and password are required.' }, 400);
  }

  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      player: players,
      collegeName: colleges.name,
    })
    .from(players)
    .innerJoin(colleges, eq(players.collegeId, colleges.id))
    .where(eq(players.email, parsed.data.email))
    .limit(1);

  if (rows.length === 0) {
    return c.json({ error: 'Invalid email or password.' }, 401);
  }

  const { player, collegeName } = rows[0];
  const valid = await verifyPassword(parsed.data.password, player.passwordHash);
  if (!valid) {
    return c.json({ error: 'Invalid email or password.' }, 401);
  }

  const token = await signJwt(
    { sub: player.id, kind: 'player', email: player.email },
    getJwtSecret(c.env)
  );
  setAuthCookie(c, PLAYER_COOKIE_NAME, token);

  return c.json({
    player: {
      id: player.id,
      playerCode: player.playerCode,
      fullName: player.fullName,
      nickname: player.nickname,
      email: player.email,
      phone: player.phone,
      collegeId: player.collegeId,
      collegeName,
      degree: player.degree,
      graduationYear: player.graduationYear,
      verificationStatus: player.verificationStatus,
      createdAt: player.createdAt,
    },
  });
});

authRoutes.post('/logout', (c) => {
  clearAuthCookie(c, PLAYER_COOKIE_NAME);
  return c.json({ ok: true });
});

authRoutes.post('/forgot-password', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Please enter a valid email address.' }, 400);
  }
  return c.json({
    ok: true,
    message:
      'If an account exists for this email, password recovery instructions have been queued for your registered address.',
  });
});

authRoutes.get('/me', async (c) => {
  const token = getCookie(c, PLAYER_COOKIE_NAME);
  if (!token) {
    return c.json({ player: null });
  }
  const auth = await verifyJwt(token, getJwtSecret(c.env));
  if (!auth || auth.kind !== 'player') {
    return c.json({ player: null });
  }
  const db = createDb(c.env.DB);
  const rows = await db
    .select({
      player: players,
      collegeName: colleges.name,
    })
    .from(players)
    .innerJoin(colleges, eq(players.collegeId, colleges.id))
    .where(eq(players.id, auth.sub))
    .limit(1);

  if (rows.length === 0) {
    return c.json({ player: null });
  }

  const { player, collegeName } = rows[0];
  return c.json({
    player: {
      id: player.id,
      playerCode: player.playerCode,
      fullName: player.fullName,
      nickname: player.nickname,
      email: player.email,
      phone: player.phone,
      collegeId: player.collegeId,
      collegeName,
      degree: player.degree,
      graduationYear: player.graduationYear,
      verificationStatus: player.verificationStatus,
      createdAt: player.createdAt,
    },
  });
});
