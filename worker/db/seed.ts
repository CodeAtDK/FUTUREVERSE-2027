import type { Database } from '../db';
import { adminUsers, colleges, partners, prizes, questions } from '../db/schema';
import { hashPassword, normalizeCollegeName } from '../lib/crypto';
import { SEED_COLLEGES, SEED_PARTNERS, SEED_PRIZES, SEED_QUESTIONS } from './seedData';
import { count } from 'drizzle-orm';

const seededDbs = new WeakMap<object, Promise<void>>();

export async function ensureSeeded(d1: D1Database, db: Database): Promise<void> {
  const existing = seededDbs.get(d1);
  if (existing) return existing;
  const promise = runSeed(db).catch((err) => {
    seededDbs.delete(d1);
    throw err;
  });
  seededDbs.set(d1, promise);
  return promise;
}

export async function runSeed(db: Database): Promise<void> {
  const now = new Date().toISOString();

  // Always sync any newly added SEED_COLLEGES safely onto existing D1 instances
  const existingColleges = await db.select({ id: colleges.id }).from(colleges);
  const existingIds = new Set(existingColleges.map((c) => c.id));
  for (const col of SEED_COLLEGES) {
    if (existingIds.has(col.id)) continue;
    await db
      .insert(colleges)
      .values({
        id: col.id,
        name: col.name,
        normalizedName: normalizeCollegeName(col.name),
        city: col.city,
        state: col.state,
        isVerified: true,
        createdAt: now,
      })
      .onConflictDoNothing();
  }

  const existingQuestions = await db.select({ total: count() }).from(questions);
  if ((existingQuestions[0]?.total ?? 0) > 0) {
    return;
  }

  for (const q of SEED_QUESTIONS) {
    await db
      .insert(questions)
      .values({
        id: q.id,
        level: q.level,
        type: q.type,
        prompt: q.prompt,
        scenarioContext: q.scenarioContext,
        optionsJson: JSON.stringify(q.options),
        timeLimitSeconds: q.timeLimitSeconds,
        isActive: true,
        orderIndex: q.orderIndex,
        createdAt: now,
      })
      .onConflictDoNothing();
  }

  for (const p of SEED_PARTNERS) {
    await db
      .insert(partners)
      .values({
        id: p.id,
        name: p.name,
        regionScope: p.regionScope,
        intendedContactMethod: p.intendedContactMethod,
        privacySummary: p.privacySummary,
        websiteUrl: p.websiteUrl,
        isActive: true,
        createdAt: now,
      })
      .onConflictDoNothing();
  }

  for (const prz of SEED_PRIZES) {
    await db
      .insert(prizes)
      .values({
        id: prz.id,
        title: prz.title,
        tier: prz.tier,
        rewardDescription: prz.rewardDescription,
        verificationStatus: prz.verificationStatus,
        updatedAt: now,
      })
      .onConflictDoNothing();
  }

  const starterAdmins = [
    {
      id: 'adm_super',
      name: 'EduxMedia Super Admin',
      email: 'superadmin@futureverse2027.in',
      passwordHash: await hashPassword('SuperAdmin@2027!'),
      role: 'super_admin',
    },
    {
      id: 'adm_comp',
      name: 'Competition Operations Manager',
      email: 'competition@futureverse2027.in',
      passwordHash: await hashPassword('CompManager@2027!'),
      role: 'competition_manager',
    },
    {
      id: 'adm_lead',
      name: 'Education Lead Manager',
      email: 'leads@futureverse2027.in',
      passwordHash: await hashPassword('LeadManager@2027!'),
      role: 'lead_manager',
    },
  ];

  for (const admin of starterAdmins) {
    await db
      .insert(adminUsers)
      .values({
        id: admin.id,
        name: admin.name,
        email: admin.email,
        passwordHash: admin.passwordHash,
        role: admin.role,
        isActive: true,
        createdAt: now,
      })
      .onConflictDoNothing();
  }
}
