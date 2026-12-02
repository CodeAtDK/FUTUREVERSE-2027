import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: typeof DatabaseSyncType };

class MockD1PreparedStatement {
  private db: DatabaseSyncType;
  private sql: string;
  private params: unknown[] = [];

  constructor(db: DatabaseSyncType, sql: string) {
    this.db = db;
    this.sql = sql;
  }

  bind(...values: unknown[]) {
    this.params = values.map((v) => {
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (v === undefined) return null;
      return v;
    });
    return this;
  }

  async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
    const stmt = this.db.prepare(this.sql);
    const row = stmt.get(...(this.params as any[])) as Record<string, unknown> | undefined;
    if (!row) return null;
    if (colName) return (row[colName] as T) ?? null;
    return row as T;
  }

  async run() {
    const stmt = this.db.prepare(this.sql);
    const info = stmt.run(...(this.params as any[]));
    return {
      success: true,
      meta: {
        changes: info.changes,
        last_row_id: Number(info.lastInsertRowid ?? 0),
        duration: 0,
        size_after: 0,
        rows_read: 0,
        rows_written: info.changes,
        changed_db: info.changes > 0,
      },
      results: [],
    };
  }

  async all<T = Record<string, unknown>>() {
    const stmt = this.db.prepare(this.sql);
    const rows = stmt.all(...(this.params as any[])) as T[];
    return {
      success: true,
      meta: {
        changes: 0,
        last_row_id: 0,
        duration: 0,
        size_after: 0,
        rows_read: rows.length,
        rows_written: 0,
        changed_db: false,
      },
      results: rows,
    };
  }

  async raw<T = unknown[]>(): Promise<T[]> {
    const stmt = this.db.prepare(this.sql) as any;
    stmt.setReturnArrays(true);
    return stmt.all(...(this.params as any[])) as T[];
  }
}

export function createTestD1(): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  const migrationDir = path.resolve(process.cwd(), 'drizzle/migrations');
  const files = fs
    .readdirSync(migrationDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sqlText = fs.readFileSync(path.join(migrationDir, file), 'utf8');
    const statements = sqlText
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const st of statements) {
      sqlite.exec(st);
    }
  }

  return {
    prepare(query: string) {
      return new MockD1PreparedStatement(sqlite, query) as unknown as D1PreparedStatement;
    },
    async batch(statements: D1PreparedStatement[]) {
      const results = [];
      for (const s of statements) {
        results.push(await s.all());
      }
      return results;
    },
    async exec(query: string) {
      sqlite.exec(query);
      return { count: 1, duration: 0 };
    },
    async dump() {
      return new ArrayBuffer(0);
    },
  } as unknown as D1Database;
}
