import { Hono } from 'hono';
import { z } from 'zod';
import { and, asc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type {
  CareerLaunchpadData,
  ClientQuestion,
  QuestionOption,
  QuestionType,
} from '../../shared/types';
import { createDb, type AppEnv } from '../db';
import {
  answers,
  futureProfiles,
  gameSessions,
  players,
  questions,
  scores,
} from '../db/schema';
import { generateCertificateCode } from '../lib/crypto';
import { requirePlayer, type AppVariables } from '../lib/rbac';
import {
  buildFutureProfile,
  capLevelScores,
  evaluateOptionScore,
  formatFutureProfileRow,
  shuffleAndPickIds,
} from '../lib/scoring';

export const gameRoutes = new Hono<{ Bindings: AppEnv; Variables: AppVariables }>();

gameRoutes.use('*', requirePlayer);

function sanitizeQuestionForClient(row: typeof questions.$inferSelect): ClientQuestion {
  const options = JSON.parse(row.optionsJson) as QuestionOption[];
  return {
    id: row.id,
    level: row.level,
    type: row.type as QuestionType,
    prompt: row.prompt,
    scenarioContext: row.scenarioContext,
    options: options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      description: opt.description,
      tag: opt.tag,
    })),
    timeLimitSeconds: row.timeLimitSeconds,
    orderIndex: row.orderIndex,
  };
}

gameRoutes.get('/session', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  let sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, auth.sub))
    .limit(1);

  const activeQuestions = await db
    .select()
    .from(questions)
    .where(eq(questions.isActive, true))
    .orderBy(asc(questions.level), asc(questions.orderIndex));

  if (sessionRows.length === 0) {
    const l4Ids = activeQuestions.filter((q) => q.level === 4).map((q) => q.id);
    const chosenArenaIds = shuffleAndPickIds(l4Ids, 5);
    const now = new Date().toISOString();
    const newSession = {
      id: `ses_${nanoid(12)}`,
      playerId: auth.sub,
      status: 'in_progress',
      currentLevel: 1,
      questionOrderJson: JSON.stringify(chosenArenaIds),
      startedAt: now,
      completedAt: null,
      durationSeconds: 0,
    };
    await db.insert(gameSessions).values(newSession).onConflictDoNothing();
    sessionRows = await db
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.playerId, auth.sub))
      .limit(1);
  }

  const session = sessionRows[0];
  const arenaIds = JSON.parse(session.questionOrderJson) as string[];

  const savedAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.sessionId, session.id));

  const answeredIds = new Set(
    savedAnswers.filter((a) => a.answeredAt !== null).map((a) => a.questionId)
  );

  const nonArenaQuestions = activeQuestions
    .filter((q) => q.level !== 4)
    .map(sanitizeQuestionForClient);

  const existingScore = await db
    .select()
    .from(scores)
    .where(eq(scores.sessionId, session.id))
    .limit(1);

  const existingProfile = await db
    .select()
    .from(futureProfiles)
    .where(eq(futureProfiles.sessionId, session.id))
    .limit(1);

  return c.json({
    session: {
      id: session.id,
      status: session.status,
      currentLevel: session.currentLevel,
      startedAt: session.startedAt,
      completedAt: session.completedAt,
      durationSeconds: session.durationSeconds,
      arenaTotal: arenaIds.length,
      arenaAnswered: arenaIds.filter((id) => answeredIds.has(id)).length,
    },
    questions: nonArenaQuestions,
    answeredQuestionIds: Array.from(answeredIds),
    score: existingScore[0] ?? null,
    profile: existingProfile[0] ? formatFutureProfileRow(existingProfile[0]) : null,
  });
});

const careerLaunchpadSchema = z.object({
  higherEdPlan: z.string().trim().min(1).max(120),
  studyDestination: z.enum(['india', 'abroad', 'both', 'undecided']),
  dreamIndiaUniversity: z.string().trim().max(180).optional().nullable(),
  dreamAbroadCountry: z.string().trim().max(100).optional().nullable(),
  dreamAbroadUniversity: z.string().trim().max(180).optional().nullable(),
});

const levelSubmitSchema = z.object({
  responses: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionId: z.string().min(1),
        missionStatement: z.string().trim().max(280).optional(),
      })
    )
    .min(1),
  careerLaunchpad: careerLaunchpadSchema.optional(),
});

gameRoutes.post('/level/:level', async (c) => {
  const levelNum = Number(c.req.param('level'));
  if (![1, 2, 3, 5].includes(levelNum)) {
    return c.json({ error: 'Use /api/game/arena/* for Level 4 timed questions.' }, 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = levelSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid level submission payload.' }, 400);
  }

  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, auth.sub))
    .limit(1);

  if (sessionRows.length === 0) {
    return c.json({ error: 'Game session not initialized.' }, 404);
  }
  const session = sessionRows[0];
  if (session.status === 'completed') {
    return c.json({ error: 'Official attempt is already completed and locked.' }, 409);
  }
  if (levelNum > session.currentLevel) {
    return c.json({ error: `Complete Level ${session.currentLevel} first.` }, 400);
  }

  const levelQuestions = await db
    .select()
    .from(questions)
    .where(and(eq(questions.level, levelNum), eq(questions.isActive, true)));

  const questionMap = new Map(levelQuestions.map((q) => [q.id, q]));
  const now = new Date().toISOString();

  for (let i = 0; i < parsed.data.responses.length; i++) {
    const item = parsed.data.responses[i];
    const q = questionMap.get(item.questionId);
    if (!q) continue;
    const options = JSON.parse(q.optionsJson) as QuestionOption[];
    const evaluation = evaluateOptionScore(
      options,
      item.selectedOptionId,
      levelNum,
      session.startedAt,
      now,
      null
    );

    const isLastLevel5Item = levelNum === 5 && i === parsed.data.responses.length - 1;
    const payloadObj: Record<string, unknown> = {};
    if (item.missionStatement) payloadObj.missionStatement = item.missionStatement;
    if (isLastLevel5Item && parsed.data.careerLaunchpad) {
      payloadObj.careerLaunchpad = parsed.data.careerLaunchpad;
    }
    const payloadJson =
      Object.keys(payloadObj).length > 0 ? JSON.stringify(payloadObj) : null;

    await db
      .insert(answers)
      .values({
        id: `ans_${nanoid(12)}`,
        sessionId: session.id,
        questionId: q.id,
        selectedOptionId: item.selectedOptionId,
        responsePayloadJson: payloadJson,
        questionServedAt: session.startedAt,
        answeredAt: now,
        isWithinTimeLimit: true,
        pointsAwarded: evaluation.pointsAwarded,
      })
      .onConflictDoNothing();
  }

  const nextLevel = levelNum === 5 ? 5 : Math.max(session.currentLevel, levelNum + 1);
  await db
    .update(gameSessions)
    .set({ currentLevel: nextLevel })
    .where(eq(gameSessions.id, session.id));

  return c.json({ ok: true, currentLevel: nextLevel });
});

gameRoutes.get('/arena/next', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, auth.sub))
    .limit(1);

  if (sessionRows.length === 0) {
    return c.json({ error: 'Session not found' }, 404);
  }
  const session = sessionRows[0];
  if (session.status === 'completed') {
    return c.json({ done: true, currentLevel: 5 });
  }
  if (session.currentLevel < 4) {
    return c.json({ error: 'Complete Levels 1-3 before entering Knowledge Arena.' }, 400);
  }

  const arenaIds = JSON.parse(session.questionOrderJson) as string[];
  const existingAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.sessionId, session.id));
  const answerByQ = new Map(existingAnswers.map((a) => [a.questionId, a]));

  for (let idx = 0; idx < arenaIds.length; idx++) {
    const qId = arenaIds[idx];
    const existing = answerByQ.get(qId);
    if (existing && existing.answeredAt) {
      continue;
    }

    const qRows = await db.select().from(questions).where(eq(questions.id, qId)).limit(1);
    if (qRows.length === 0) continue;
    const q = qRows[0];
    const now = new Date().toISOString();

    let servedAt = existing?.questionServedAt ?? now;
    if (!existing) {
      await db
        .insert(answers)
        .values({
          id: `ans_${nanoid(12)}`,
          sessionId: session.id,
          questionId: q.id,
          selectedOptionId: null,
          responsePayloadJson: null,
          questionServedAt: servedAt,
          answeredAt: null,
          isWithinTimeLimit: true,
          pointsAwarded: 0,
        })
        .onConflictDoNothing();
      const inserted = await db
        .select()
        .from(answers)
        .where(and(eq(answers.sessionId, session.id), eq(answers.questionId, q.id)))
        .limit(1);
      servedAt = inserted[0]?.questionServedAt ?? servedAt;
    }

    const limit = q.timeLimitSeconds ?? 25;
    const elapsed = (Date.now() - new Date(servedAt).getTime()) / 1000;
    const remainingSeconds = Math.max(0, Math.ceil(limit - elapsed));

    return c.json({
      done: false,
      index: idx + 1,
      total: arenaIds.length,
      remainingSeconds,
      question: sanitizeQuestionForClient(q),
    });
  }

  // All 5 arena questions answered — unlock Level 5
  await db
    .update(gameSessions)
    .set({ currentLevel: 5 })
    .where(eq(gameSessions.id, session.id));

  return c.json({ done: true, currentLevel: 5 });
});

const arenaAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1),
});

gameRoutes.post('/arena/answer', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = arenaAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid answer payload' }, 400);
  }

  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, auth.sub))
    .limit(1);

  if (sessionRows.length === 0) return c.json({ error: 'Session not found' }, 404);
  const session = sessionRows[0];
  if (session.status === 'completed') {
    return c.json({ error: 'Session already completed' }, 409);
  }

  const arenaIds = JSON.parse(session.questionOrderJson) as string[];
  if (!arenaIds.includes(parsed.data.questionId)) {
    return c.json({ error: 'Question not part of your randomized arena set' }, 400);
  }

  const ansRows = await db
    .select()
    .from(answers)
    .where(
      and(
        eq(answers.sessionId, session.id),
        eq(answers.questionId, parsed.data.questionId)
      )
    )
    .limit(1);

  if (ansRows.length === 0) {
    return c.json({ error: 'Question was not served yet' }, 400);
  }
  const ans = ansRows[0];
  if (ans.answeredAt) {
    // Idempotent safe return on retry
    return c.json({
      ok: true,
      pointsAwarded: ans.pointsAwarded,
      isWithinTimeLimit: ans.isWithinTimeLimit,
    });
  }

  const qRows = await db
    .select()
    .from(questions)
    .where(eq(questions.id, parsed.data.questionId))
    .limit(1);
  if (qRows.length === 0) return c.json({ error: 'Question missing' }, 404);

  const q = qRows[0];
  const options = JSON.parse(q.optionsJson) as QuestionOption[];
  const now = new Date().toISOString();
  const evaluation = evaluateOptionScore(
    options,
    parsed.data.selectedOptionId,
    4,
    ans.questionServedAt,
    now,
    q.timeLimitSeconds ?? 25
  );

  await db
    .update(answers)
    .set({
      selectedOptionId:
        parsed.data.selectedOptionId === '__TIMEOUT__' ? null : parsed.data.selectedOptionId,
      answeredAt: now,
      isWithinTimeLimit: evaluation.isWithinTimeLimit,
      pointsAwarded: evaluation.pointsAwarded,
    })
    .where(eq(answers.id, ans.id));

  // Check if all arena questions are now answered
  const updatedAnswers = await db
    .select()
    .from(answers)
    .where(eq(answers.sessionId, session.id));
  const answeredSet = new Set(
    updatedAnswers.filter((a) => a.answeredAt !== null).map((a) => a.questionId)
  );
  const allArenaDone = arenaIds.every((id) => answeredSet.has(id));
  if (allArenaDone) {
    await db
      .update(gameSessions)
      .set({ currentLevel: 5 })
      .where(eq(gameSessions.id, session.id));
  }

  return c.json({
    ok: true,
    pointsAwarded: evaluation.pointsAwarded,
    isWithinTimeLimit: evaluation.isWithinTimeLimit,
    allArenaDone,
  });
});

gameRoutes.post('/complete', async (c) => {
  const auth = c.get('playerAuth')!;
  const db = createDb(c.env.DB);

  const sessionRows = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.playerId, auth.sub))
    .limit(1);

  if (sessionRows.length === 0) return c.json({ error: 'Session not found' }, 404);
  const session = sessionRows[0];

  const existingScore = await db
    .select()
    .from(scores)
    .where(eq(scores.sessionId, session.id))
    .limit(1);
  const existingProfile = await db
    .select()
    .from(futureProfiles)
    .where(eq(futureProfiles.sessionId, session.id))
    .limit(1);

  if (session.status === 'completed' && existingScore.length > 0 && existingProfile.length > 0) {
    return c.json({
      score: existingScore[0],
      profile: formatFutureProfileRow(existingProfile[0]),
    });
  }

  const playerRows = await db
    .select()
    .from(players)
    .where(eq(players.id, auth.sub))
    .limit(1);
  if (playerRows.length === 0) return c.json({ error: 'Player missing' }, 404);
  const player = playerRows[0];

  const sessionAnswers = await db
    .select({
      answer: answers,
      question: questions,
    })
    .from(answers)
    .innerJoin(questions, eq(answers.questionId, questions.id))
    .where(eq(answers.sessionId, session.id));

  const rawByLevel: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const traitTotals: Record<string, number> = {};
  let launchpad: CareerLaunchpadData | null = null;

  for (const row of sessionAnswers) {
    rawByLevel[row.question.level] =
      (rawByLevel[row.question.level] ?? 0) + row.answer.pointsAwarded;
    if (row.answer.selectedOptionId) {
      const opts = JSON.parse(row.question.optionsJson) as QuestionOption[];
      const chosen = opts.find((o) => o.id === row.answer.selectedOptionId);
      if (chosen?.traits) {
        for (const [k, v] of Object.entries(chosen.traits)) {
          traitTotals[k] = (traitTotals[k] ?? 0) + v;
        }
      }
    }
    if (row.answer.responsePayloadJson) {
      try {
        const parsedPayload = JSON.parse(row.answer.responsePayloadJson) as {
          careerLaunchpad?: CareerLaunchpadData;
        };
        if (parsedPayload.careerLaunchpad) {
          launchpad = parsedPayload.careerLaunchpad;
        }
      } catch {
        // ignore malformed legacy payload
      }
    }
  }

  const capped = capLevelScores(rawByLevel);
  const completedAt = new Date().toISOString();
  const durationSeconds = Math.max(
    1,
    Math.round((new Date(completedAt).getTime() - new Date(session.startedAt).getTime()) / 1000)
  );

  await db
    .update(gameSessions)
    .set({
      status: 'completed',
      currentLevel: 5,
      completedAt,
      durationSeconds,
    })
    .where(eq(gameSessions.id, session.id));

  const scoreId = `scr_${nanoid(12)}`;
  await db
    .insert(scores)
    .values({
      id: scoreId,
      sessionId: session.id,
      playerId: player.id,
      collegeId: player.collegeId,
      level1Score: capped.level1Score,
      level2Score: capped.level2Score,
      level3Score: capped.level3Score,
      level4Score: capped.level4Score,
      level5Score: capped.level5Score,
      totalScore: capped.totalScore,
      durationSeconds,
      isEligible: true,
      calculatedAt: completedAt,
    })
    .onConflictDoNothing();

  const builtProfile = buildFutureProfile(traitTotals, capped.totalScore);
  const certificateCode = generateCertificateCode();

  await db
    .insert(futureProfiles)
    .values({
      id: `prf_${nanoid(12)}`,
      sessionId: session.id,
      playerId: player.id,
      archetypeTitle: builtProfile.archetypeTitle,
      archetypeCode: builtProfile.archetypeCode,
      summary: builtProfile.summary,
      traitsJson: JSON.stringify(builtProfile.traits),
      recommendedTracksJson: JSON.stringify(builtProfile.recommendedTracks),
      higherEdPlan: launchpad?.higherEdPlan ?? null,
      studyDestination: launchpad?.studyDestination ?? null,
      dreamIndiaUniversity: launchpad?.dreamIndiaUniversity || null,
      dreamAbroadCountry: launchpad?.dreamAbroadCountry || null,
      dreamAbroadUniversity: launchpad?.dreamAbroadUniversity || null,
      certificateCode,
      createdAt: completedAt,
    })
    .onConflictDoNothing();

  const finalScore = await db
    .select()
    .from(scores)
    .where(eq(scores.sessionId, session.id))
    .limit(1);
  const finalProfile = await db
    .select()
    .from(futureProfiles)
    .where(eq(futureProfiles.sessionId, session.id))
    .limit(1);

  return c.json({
    score: finalScore[0],
    profile: formatFutureProfileRow(finalProfile[0]),
  });
});
