import { eq, desc, asc } from 'drizzle-orm';
import type { Database } from '../db';
import { colleges, players, scores } from '../db/schema';
import { COLLEGE_MIN_PARTICIPANTS, COLLEGE_TOP_N_AVERAGE } from '../../shared/types';

export interface IndividualLeaderboardRow {
  rank: number;
  playerId: string;
  playerCode: string;
  nickname: string;
  collegeId: string;
  collegeName: string;
  totalScore: number;
  durationSeconds: number;
  calculatedAt: string;
}

export interface CollegeLeaderboardRow {
  rank: number;
  collegeId: string;
  collegeName: string;
  city: string;
  state: string;
  participantCount: number;
  top20Average: number;
  topScore: number;
  qualified: boolean;
}

export async function getLeaderboardsData(db: Database) {
  const rows = await db
    .select({
      playerId: players.id,
      playerCode: players.playerCode,
      nickname: players.nickname,
      collegeId: colleges.id,
      collegeName: colleges.name,
      city: colleges.city,
      state: colleges.state,
      totalScore: scores.totalScore,
      durationSeconds: scores.durationSeconds,
      calculatedAt: scores.calculatedAt,
    })
    .from(scores)
    .innerJoin(players, eq(scores.playerId, players.id))
    .innerJoin(colleges, eq(scores.collegeId, colleges.id))
    .where(eq(scores.isEligible, true))
    .orderBy(desc(scores.totalScore), asc(scores.durationSeconds), asc(scores.calculatedAt));

  const individual: IndividualLeaderboardRow[] = rows.map((row, idx) => ({
    rank: idx + 1,
    playerId: row.playerId,
    playerCode: row.playerCode,
    nickname: row.nickname,
    collegeId: row.collegeId,
    collegeName: row.collegeName,
    totalScore: row.totalScore,
    durationSeconds: row.durationSeconds,
    calculatedAt: row.calculatedAt,
  }));

  const collegeBuckets = new Map<
    string,
    {
      collegeId: string;
      collegeName: string;
      city: string;
      state: string;
      scores: number[];
    }
  >();

  for (const row of rows) {
    let bucket = collegeBuckets.get(row.collegeId);
    if (!bucket) {
      bucket = {
        collegeId: row.collegeId,
        collegeName: row.collegeName,
        city: row.city,
        state: row.state,
        scores: [],
      };
      collegeBuckets.set(row.collegeId, bucket);
    }
    bucket.scores.push(row.totalScore);
  }

  const qualifiedColleges: CollegeLeaderboardRow[] = [];
  const qualifyingSoon: CollegeLeaderboardRow[] = [];

  for (const bucket of collegeBuckets.values()) {
    const sorted = [...bucket.scores].sort((a, b) => b - a);
    const topSlice = sorted.slice(0, COLLEGE_TOP_N_AVERAGE);
    const avg =
      topSlice.length > 0
        ? Math.round((topSlice.reduce((sum, s) => sum + s, 0) / topSlice.length) * 100) / 100
        : 0;
    const item: CollegeLeaderboardRow = {
      rank: 0,
      collegeId: bucket.collegeId,
      collegeName: bucket.collegeName,
      city: bucket.city,
      state: bucket.state,
      participantCount: sorted.length,
      top20Average: avg,
      topScore: sorted[0] ?? 0,
      qualified: sorted.length >= COLLEGE_MIN_PARTICIPANTS,
    };
    if (item.qualified) {
      qualifiedColleges.push(item);
    } else {
      qualifyingSoon.push(item);
    }
  }

  qualifiedColleges.sort((a, b) => {
    if (b.top20Average !== a.top20Average) return b.top20Average - a.top20Average;
    if (b.participantCount !== a.participantCount) return b.participantCount - a.participantCount;
    return b.topScore - a.topScore;
  });

  qualifiedColleges.forEach((c, idx) => {
    c.rank = idx + 1;
  });

  qualifyingSoon.sort((a, b) => b.participantCount - a.participantCount);

  const avgScore =
    individual.length > 0
      ? Math.round(
          (individual.reduce((sum, r) => sum + r.totalScore, 0) / individual.length) * 10
        ) / 10
      : 0;

  return {
    stats: {
      totalFinishers: individual.length,
      averageScore: avgScore,
      rankedCollegesCount: qualifiedColleges.length,
      activeCollegesCount: collegeBuckets.size,
    },
    individual,
    colleges: qualifiedColleges,
    qualifyingSoon,
  };
}
