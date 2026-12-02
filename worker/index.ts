import { Hono } from 'hono';
import { createDb, type AppEnv } from './db';
import { ensureSeeded } from './db/seed';
import type { AppVariables } from './lib/rbac';
import { adminRoutes } from './routes/admin';
import { authRoutes } from './routes/auth';
import { gameRoutes } from './routes/game';
import { publicRoutes } from './routes/public';
import { studentRoutes } from './routes/student';

export function createApp() {
  const app = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

  app.use('/api/*', async (c, next) => {
    const db = createDb(c.env.DB);
    await ensureSeeded(c.env.DB, db);
    await next();
  });

  app.route('/api/auth', authRoutes);
  app.route('/api/game', gameRoutes);
  app.route('/api/student', studentRoutes);
  app.route('/api/admin', adminRoutes);
  app.route('/api', publicRoutes);

  app.all('/api/*', (c) => c.json({ error: 'API route not found' }, 404));

  app.get('*', async (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.text('Static assets binding unavailable', 404);
  });

  return app;
}

const app = createApp();
export default app;
