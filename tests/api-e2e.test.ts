import { describe, expect, it } from 'vitest';
import { createApp } from '../worker/index';
import type { AppEnv } from '../worker/db';
import { SEED_QUESTIONS } from '../worker/db/seedData';
import { createTestD1 } from './helpers/d1Shim';

function makeEnv(db: D1Database): AppEnv {
  return {
    DB: db,
    ASSETS: {
      fetch: async () => new Response('ok', { status: 200 }),
    } as unknown as Fetcher,
    JWT_SECRET: 'test-jwt-secret-futureverse-2027',
  };
}

function extractCookie(res: Response): string {
  const raw = res.headers.get('set-cookie') || '';
  return raw.split(';')[0];
}

async function req(
  app: ReturnType<typeof createApp>,
  env: AppEnv,
  path: string,
  options: { method?: string; body?: unknown; cookie?: string } = {}
) {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.cookie) headers['Cookie'] = options.cookie;

  return app.fetch(
    new Request(`http://localhost${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    }),
    env
  );
}

async function registerAndPlayFullRun(
  app: ReturnType<typeof createApp>,
  env: AppEnv,
  opts: { email: string; nickname: string; collegeId: string }
) {
  const reg = await req(app, env, '/api/auth/register', {
    method: 'POST',
    body: {
      fullName: `Student ${opts.nickname}`,
      nickname: opts.nickname,
      email: opts.email,
      phone: '+91 9876543210',
      password: 'Password@2027',
      collegeId: opts.collegeId,
      degree: 'B.Tech / B.E.',
      graduationYear: 2027,
    },
  });
  expect(reg.status).toBe(201);
  const regJson = (await reg.json()) as any;
  expect(regJson.player.playerCode).toMatch(/^FV27-/);
  const cookie = extractCookie(reg);

  const ses = await req(app, env, '/api/game/session', { cookie });
  expect(ses.status).toBe(200);
  const sesJson = (await ses.json()) as any;
  const qs = sesJson.questions as Array<any>;

  for (const level of [1, 2, 3]) {
    const levelQs = qs.filter((q) => q.level === level);
    const submit = await req(app, env, `/api/game/level/${level}`, {
      method: 'POST',
      cookie,
      body: {
        responses: levelQs.map((q) => ({
          questionId: q.id,
          selectedOptionId: q.options[0].id,
        })),
      },
    });
    expect(submit.status).toBe(200);
  }

  // Level 4 timed arena (5 questions)
  for (let i = 0; i < 5; i++) {
    const nextRes = await req(app, env, '/api/game/arena/next', { cookie });
    const nextJson = (await nextRes.json()) as any;
    expect(nextJson.done).toBe(false);

    const seedQ = SEED_QUESTIONS.find((q) => q.id === nextJson.question.id)!;
    const correctOpt = seedQ.options.find((o) => o.isCorrect)!;
    const ansRes = await req(app, env, '/api/game/arena/answer', {
      method: 'POST',
      cookie,
      body: {
        questionId: nextJson.question.id,
        selectedOptionId: correctOpt.id,
      },
    });
    expect(ansRes.status).toBe(200);

    // Verify idempotent duplicate submission does not error or double-score
    const dupRes = await req(app, env, '/api/game/arena/answer', {
      method: 'POST',
      cookie,
      body: {
        questionId: nextJson.question.id,
        selectedOptionId: correctOpt.id,
      },
    });
    expect(dupRes.status).toBe(200);
  }

  const doneNext = await req(app, env, '/api/game/arena/next', { cookie });
  expect(((await doneNext.json()) as any).done).toBe(true);

  const l5Qs = qs.filter((q) => q.level === 5);
  const l5Res = await req(app, env, '/api/game/level/5', {
    method: 'POST',
    cookie,
    body: {
      responses: l5Qs.map((q) => ({
        questionId: q.id,
        selectedOptionId: q.options[0].id,
        missionStatement: 'Build inclusive AI learning rails across Bharat.',
      })),
    },
  });
  expect(l5Res.status).toBe(200);

  const compRes = await req(app, env, '/api/game/complete', {
    method: 'POST',
    cookie,
  });
  expect(compRes.status).toBe(200);
  const compJson = (await compRes.json()) as any;
  return { cookie, player: regJson.player, compJson };
}

describe('FUTUREVERSE 2027 End-to-End API & Security', () => {
  it('completes full student flow, certificate verification, consent isolation, and RBAC', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const app = createApp();

    // 1. Complete full student run
    const { cookie, compJson } = await registerAndPlayFullRun(app, env, {
      email: 'aarav@iitb.ac.in',
      nickname: 'AaravX',
      collegeId: 'col_iitb',
    });

    expect(compJson.score.totalScore).toBe(100);
    expect(compJson.profile.certificateCode).toMatch(/^CERT-27-/);

    // 2. Verify certificate publicly
    const certVerify = await req(
      app,
      env,
      `/api/verify/${compJson.profile.certificateCode}`
    );
    expect(certVerify.status).toBe(200);
    const certJson = (await certVerify.json()) as any;
    expect(certJson.valid).toBe(true);
    expect(certJson.certificate.totalScore).toBe(100);

    // 3. Register a second student who chooses "No follow-up" (must NOT leak to Lead Manager)
    const nonConsented = await registerAndPlayFullRun(app, env, {
      email: 'private@iitd.ac.in',
      nickname: 'PrivateUser',
      collegeId: 'col_iitd',
    });
    const noConsentRes = await req(app, env, '/api/student/consent', {
      method: 'POST',
      cookie: nonConsented.cookie,
      body: {
        interestScope: 'none',
        partnerIds: [],
        permittedFields: [],
        explicitPermission: false,
      },
    });
    expect(noConsentRes.status).toBe(200);

    // 4. First student explicitly consents to one partner with limited fields (no phone!)
    const consentRes = await req(app, env, '/api/student/consent', {
      method: 'POST',
      cookie,
      body: {
        interestScope: 'india',
        partnerIds: ['prt_ashoka_x'],
        permittedFields: ['fullName', 'email', 'college'],
        explicitPermission: true,
      },
    });
    expect(consentRes.status).toBe(200);

    // 5. Test Lead Manager RBAC & PII masking
    const leadLogin = await req(app, env, '/api/admin/login', {
      method: 'POST',
      body: { email: 'leads@futureverse2027.in', password: 'LeadManager@2027!' },
    });
    expect(leadLogin.status).toBe(200);
    const leadCookie = extractCookie(leadLogin);

    // Lead Manager MUST be blocked from competition rankings & question mutation
    expect((await req(app, env, '/api/admin/rankings', { cookie: leadCookie })).status).toBe(403);
    expect((await req(app, env, '/api/admin/questions', { cookie: leadCookie })).status).toBe(403);
    expect((await req(app, env, '/api/admin/users', { cookie: leadCookie })).status).toBe(403);

    // Lead Manager CAN see consented leads — and ONLY permitted fields, never PrivateUser
    const leadsRes = await req(app, env, '/api/admin/leads', { cookie: leadCookie });
    expect(leadsRes.status).toBe(200);
    const leadsJson = (await leadsRes.json()) as any;
    expect(leadsJson.leads).toHaveLength(1);
    expect(leadsJson.leads[0].email).toBe('aarav@iitb.ac.in');
    expect(leadsJson.leads[0].phone).toBe('[Not permitted]');

    // 6. Test Competition Manager RBAC
    const compLogin = await req(app, env, '/api/admin/login', {
      method: 'POST',
      body: { email: 'competition@futureverse2027.in', password: 'CompManager@2027!' },
    });
    expect(compLogin.status).toBe(200);
    const compCookie = extractCookie(compLogin);
    expect((await req(app, env, '/api/admin/leads', { cookie: compCookie })).status).toBe(403);
    expect((await req(app, env, '/api/admin/partners', { cookie: compCookie })).status).toBe(403);
    expect((await req(app, env, '/api/admin/rankings', { cookie: compCookie })).status).toBe(200);
  });

  it('enforces college minimum 10 participants and Top-20 average on College Leaderboard', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const app = createApp();

    // Register 9 students for IIT Delhi (below 10 -> should NOT rank yet)
    for (let i = 1; i <= 9; i++) {
      await registerAndPlayFullRun(app, env, {
        email: `iitd_${i}@iitd.ac.in`,
        nickname: `IITD_${i}`,
        collegeId: 'col_iitd',
      });
    }

    // Register 10 students for IIT Bombay (meets min 10 -> MUST rank)
    for (let i = 1; i <= 10; i++) {
      await registerAndPlayFullRun(app, env, {
        email: `iitb_${i}@iitb.ac.in`,
        nickname: `IITB_${i}`,
        collegeId: 'col_iitb',
      });
    }

    const lbRes = await req(app, env, '/api/leaderboards');
    expect(lbRes.status).toBe(200);
    const lb = (await lbRes.json()) as any;
    expect(lb.stats.totalFinishers).toBe(19);
    expect(lb.colleges).toHaveLength(1);
    expect(lb.colleges[0].collegeId).toBe('col_iitb');
    expect(lb.colleges[0].participantCount).toBe(10);
    expect(lb.colleges[0].top20Average).toBe(100);
    expect(lb.qualifyingSoon).toHaveLength(1);
    expect(lb.qualifyingSoon[0].collegeId).toBe('col_iitd');
  });

  it('seeds deduplicated DU/IPU/JIIT colleges and persists Level 5 Career Launchpad intent + exports', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const app = createApp();

    // 1. Verify full deduplicated college directory
    const colRes = await req(app, env, '/api/colleges');
    expect(colRes.status).toBe(200);
    const colJson = (await colRes.json()) as { colleges: Array<{ id: string; name: string }> };
    const names = new Set(colJson.colleges.map((c) => c.name));
    expect(colJson.colleges.length).toBeGreaterThanOrEqual(74);
    expect(names.has('Miranda House (DU)')).toBe(true);
    expect(names.has('PGDAV College (DU)')).toBe(true);
    expect(names.has('MAIT - Maharaja Agrasen Institute of Technology (IPU)')).toBe(true);
    expect(names.has('Jaypee Institute of Information Technology (JIIT Sector 62)')).toBe(true);
    expect(names.has('Shaheed Sukhdev College of Business Studies (DU)')).toBe(true);

    // 2. Register student at Miranda House & play through Level 5 with Abroad Launchpad intent
    const reg = await req(app, env, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Ananya Sharma',
        nickname: 'AnanyaS',
        email: 'ananya@miranda.du.ac.in',
        phone: '+91 9811122233',
        password: 'Password@2027',
        collegeId: 'col_du_miranda',
        degree: 'B.Sc (Hons)',
        graduationYear: 2027,
      },
    });
    expect(reg.status).toBe(201);
    const cookie = extractCookie(reg);

    const sesJson = (await (await req(app, env, '/api/game/session', { cookie })).json()) as any;
    const qs = sesJson.questions as Array<any>;

    for (const level of [1, 2, 3]) {
      const levelQs = qs.filter((q) => q.level === level);
      expect(
        (
          await req(app, env, `/api/game/level/${level}`, {
            method: 'POST',
            cookie,
            body: {
              responses: levelQs.map((q) => ({ questionId: q.id, selectedOptionId: q.options[0].id })),
            },
          })
        ).status
      ).toBe(200);
    }

    for (let i = 0; i < 5; i++) {
      const nextJson = (await (await req(app, env, '/api/game/arena/next', { cookie })).json()) as any;
      const seedQ = SEED_QUESTIONS.find((q) => q.id === nextJson.question.id)!;
      const correctOpt = seedQ.options.find((o) => o.isCorrect)!;
      expect(
        (
          await req(app, env, '/api/game/arena/answer', {
            method: 'POST',
            cookie,
            body: { questionId: nextJson.question.id, selectedOptionId: correctOpt.id },
          })
        ).status
      ).toBe(200);
    }

    const l5Qs = qs.filter((q) => q.level === 5);
    const l5Submit = await req(app, env, '/api/game/level/5', {
      method: 'POST',
      cookie,
      body: {
        responses: l5Qs.map((q) => ({
          questionId: q.id,
          selectedOptionId: q.options[0].id,
          missionStatement: 'Scale clean fintech & climate systems.',
        })),
        careerLaunchpad: {
          higherEdPlan: 'mba_management',
          studyDestination: 'abroad',
          dreamIndiaUniversity: null,
          dreamAbroadCountry: 'United Kingdom',
          dreamAbroadUniversity: 'London Business School',
        },
      },
    });
    expect(l5Submit.status).toBe(200);

    const compJson = (
      await (await req(app, env, '/api/game/complete', { method: 'POST', cookie })).json()
    ) as any;
    expect(compJson.profile.launchpad).toEqual({
      higherEdPlan: 'mba_management',
      studyDestination: 'abroad',
      dreamIndiaUniversity: null,
      dreamAbroadCountry: 'United Kingdom',
      dreamAbroadUniversity: 'London Business School',
    });

    // 3. Super Admin sees launchpadStats & career_insights CSV; Lead Manager cannot access career_insights CSV
    const superLogin = await req(app, env, '/api/admin/login', {
      method: 'POST',
      body: { email: 'superadmin@futureverse2027.in', password: 'SuperAdmin@2027!' },
    });
    expect(superLogin.status).toBe(200);
    const superCookie = extractCookie(superLogin);

    const analyticsJson = (
      await (await req(app, env, '/api/admin/analytics', { cookie: superCookie })).json()
    ) as any;
    expect(analyticsJson.launchpadStats.totalCaptured).toBe(1);
    expect(analyticsJson.launchpadStats.abroad).toBe(1);

    const insightsRes = await req(app, env, '/api/admin/reports/career_insights', {
      cookie: superCookie,
    });
    expect(insightsRes.status).toBe(200);
    const csvText = await insightsRes.text();
    expect(csvText).toContain('Miranda House (DU)');
    expect(csvText).toContain('London Business School');

    const leadLogin = await req(app, env, '/api/admin/login', {
      method: 'POST',
      body: { email: 'leads@futureverse2027.in', password: 'LeadManager@2027!' },
    });
    const leadCookie = extractCookie(leadLogin);
    expect(
      (await req(app, env, '/api/admin/reports/career_insights', { cookie: leadCookie })).status
    ).toBe(403);
  });
});
