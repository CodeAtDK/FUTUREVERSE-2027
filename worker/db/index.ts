import { drizzle, type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from './schema';

export type Database = DrizzleD1Database<typeof schema>;

export interface AppEnv {
  DB: D1Database;
  ASSETS: Fetcher;
  JWT_SECRET?: string;
  APP_NAME?: string;
  BRAND_OWNER?: string;
}

export function createDb(d1: D1Database): Database {
  return drizzle(d1, { schema });
}
