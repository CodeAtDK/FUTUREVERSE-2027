import { describe, expect, it } from 'vitest';
import {
  buildFutureProfile,
  capLevelScores,
  evaluateOptionScore,
  shuffleAndPickIds,
} from '../worker/lib/scoring';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from '../worker/lib/crypto';
import type { QuestionOption } from '../shared/types';

describe('Scoring & Crypto Engine', () => {
  it('enforces level score caps and maximum 100 points', () => {
    const capped = capLevelScores({
      1: 20,
      2: 30,
      3: 40,
      4: 50,
      5: 60,
    });
    expect(capped).toEqual({
      level1Score: 10,
      level2Score: 15,
      level3Score: 20,
      level4Score: 25,
      level5Score: 30,
      totalScore: 100,
    });
  });

  it('rejects expired Level 4 timed answers and awards 0 points', () => {
    const options: QuestionOption[] = [
      { id: 'a', label: 'Correct', points: 5, isCorrect: true },
      { id: 'b', label: 'Wrong', points: 0, isCorrect: false },
    ];
    const served = '2026-12-02T10:00:00.000Z';
    const onTime = '2026-12-02T10:00:20.000Z';
    const expired = '2026-12-02T10:00:35.000Z';

    const validRes = evaluateOptionScore(options, 'a', 4, served, onTime, 25);
    expect(validRes.isWithinTimeLimit).toBe(true);
    expect(validRes.pointsAwarded).toBe(5);

    const lateRes = evaluateOptionScore(options, 'a', 4, served, expired, 25);
    expect(lateRes.isWithinTimeLimit).toBe(false);
    expect(lateRes.pointsAwarded).toBe(0);
  });

  it('randomizes Level 4 questions cleanly without duplicates', () => {
    const pool = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'];
    const picked = shuffleAndPickIds(pool, 5);
    expect(picked).toHaveLength(5);
    expect(new Set(picked).size).toBe(5);
  });

  it('generates a deterministic Future Profile from traits', () => {
    const profile = buildFutureProfile({ tech: 8, vision: 4 }, 90);
    expect(profile.archetypeCode).toBe('ARCH-AI');
    expect(profile.recommendedTracks.length).toBeGreaterThan(0);
    expect(profile.traits.tech).toBe(100);
  });

  it('hashes and verifies passwords and JWTs using Web Crypto', async () => {
    const hash = await hashPassword('Future2027!');
    expect(await verifyPassword('Future2027!', hash)).toBe(true);
    expect(await verifyPassword('WrongPass!', hash)).toBe(false);

    const secret = 'test-secret-key-at-least-16-chars';
    const token = await signJwt(
      { sub: 'ply_1', kind: 'player', email: 'a@b.com' },
      secret
    );
    const verified = await verifyJwt(token, secret);
    expect(verified?.sub).toBe('ply_1');
    expect(await verifyJwt(token, 'wrong-secret-key-12345')).toBeNull();
  });
});
