import type { Context, Next } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { AdminRole } from '../../shared/types';
import { verifyJwt, type SessionJwtPayload } from './crypto';
import type { AppEnv } from '../db';

export const PLAYER_COOKIE_NAME = 'fv27_player_session';
export const ADMIN_COOKIE_NAME = 'fv27_admin_session';

const FALLBACK_DEV_SECRET = 'fv27-dev-secret-change-in-cloudflare-env-2027';

export function getJwtSecret(env: AppEnv): string {
  return env.JWT_SECRET && env.JWT_SECRET.length >= 16 ? env.JWT_SECRET : FALLBACK_DEV_SECRET;
}

export function setAuthCookie(
  c: Context,
  name: string,
  token: string,
  maxAgeSeconds = 60 * 60 * 24 * 7
) {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  setCookie(c, name, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export function clearAuthCookie(c: Context, name: string) {
  deleteCookie(c, name, { path: '/' });
}

export type AppVariables = {
  playerAuth?: SessionJwtPayload;
  adminAuth?: SessionJwtPayload;
};

export async function requirePlayer(
  c: Context<{ Bindings: AppEnv; Variables: AppVariables }>,
  next: Next
) {
  const token = getCookie(c, PLAYER_COOKIE_NAME);
  if (!token) {
    return c.json({ error: 'Authentication required' }, 401);
  }
  const payload = await verifyJwt(token, getJwtSecret(c.env));
  if (!payload || payload.kind !== 'player') {
    return c.json({ error: 'Invalid or expired student session' }, 401);
  }
  c.set('playerAuth', payload);
  await next();
}

export function requireAdmin(allowedRoles?: AdminRole[]) {
  return async (c: Context<{ Bindings: AppEnv; Variables: AppVariables }>, next: Next) => {
    const token = getCookie(c, ADMIN_COOKIE_NAME);
    if (!token) {
      return c.json({ error: 'Admin authentication required' }, 401);
    }
    const payload = await verifyJwt(token, getJwtSecret(c.env));
    if (!payload || payload.kind !== 'admin' || !payload.role) {
      return c.json({ error: 'Invalid or expired admin session' }, 401);
    }
    if (allowedRoles && !allowedRoles.includes(payload.role as AdminRole)) {
      return c.json({ error: 'Insufficient role permissions for this resource' }, 403);
    }
    c.set('adminAuth', payload);
    await next();
  };
}
