import type {
  CareerLaunchpadData,
  FutureProfileData,
  QuestionOption,
  StudyDestinationChoice,
} from '../../shared/types';

export const LEVEL_CAPS: Record<number, number> = {
  1: 10,
  2: 15,
  3: 20,
  4: 25,
  5: 30,
};

export function shuffleAndPickIds(ids: string[], count: number): string[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const rand = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[rand];
    copy[rand] = tmp;
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function evaluateOptionScore(
  options: QuestionOption[],
  selectedOptionId: string,
  level: number,
  servedAtIso: string,
  answeredAtIso: string,
  timeLimitSeconds: number | null
): { pointsAwarded: number; isWithinTimeLimit: boolean; traits: Record<string, number> } {
  const chosen = options.find((opt) => opt.id === selectedOptionId);
  if (!chosen) {
    return { pointsAwarded: 0, isWithinTimeLimit: true, traits: {} };
  }

  let isWithinTimeLimit = true;
  if (timeLimitSeconds && timeLimitSeconds > 0) {
    const servedMs = new Date(servedAtIso).getTime();
    const answeredMs = new Date(answeredAtIso).getTime();
    const elapsedSeconds = (answeredMs - servedMs) / 1000;
    // 2-second grace buffer for mobile network transit
    if (elapsedSeconds > timeLimitSeconds + 2) {
      isWithinTimeLimit = false;
    }
  }

  const pointsAwarded =
    level === 4
      ? isWithinTimeLimit && chosen.isCorrect
        ? chosen.points
        : 0
      : Math.max(0, chosen.points);

  return {
    pointsAwarded,
    isWithinTimeLimit,
    traits: chosen.traits ?? {},
  };
}

export function capLevelScores(rawByLevel: Record<number, number>) {
  const level1Score = Math.min(LEVEL_CAPS[1], Math.max(0, rawByLevel[1] ?? 0));
  const level2Score = Math.min(LEVEL_CAPS[2], Math.max(0, rawByLevel[2] ?? 0));
  const level3Score = Math.min(LEVEL_CAPS[3], Math.max(0, rawByLevel[3] ?? 0));
  const level4Score = Math.min(LEVEL_CAPS[4], Math.max(0, rawByLevel[4] ?? 0));
  const level5Score = Math.min(LEVEL_CAPS[5], Math.max(0, rawByLevel[5] ?? 0));
  const totalScore = Math.min(
    100,
    level1Score + level2Score + level3Score + level4Score + level5Score
  );
  return {
    level1Score,
    level2Score,
    level3Score,
    level4Score,
    level5Score,
    totalScore,
  };
}

interface ArchetypeRule {
  code: string;
  title: string;
  primaryTrait: string;
  summary: string;
  tracks: string[];
}

const ARCHETYPES: ArchetypeRule[] = [
  {
    code: 'ARCH-AI',
    title: 'Systems & AI Architect',
    primaryTrait: 'tech',
    summary:
      'You combine first-principles technical depth with systems scale—turning emerging tools into durable digital infrastructure.',
    tracks: ['Applied AI & Engineering', 'Digital Public Infrastructure', 'Deep-Tech Product Architecture'],
  },
  {
    code: 'ARCH-CAT',
    title: 'Velocity Venture Catalyst',
    primaryTrait: 'execution',
    summary:
      'You thrive under constraints, ship prototypes rapidly, and convert uncertain campus opportunities into real-world momentum.',
    tracks: ['Venture Building & Product', 'Growth Strategy & FinTech', 'Zero-to-One Operations'],
  },
  {
    code: 'ARCH-VIS',
    title: '2030 Frontier Visionary',
    primaryTrait: 'vision',
    summary:
      'You orient around multi-year planetary and societal shifts—balancing frontier ambition with clear strategic direction.',
    tracks: ['Climate & Clean Energy', 'Space & Frontier Systems', 'Global Research Fellowships'],
  },
  {
    code: 'ARCH-STR',
    title: 'Precision Decision Strategist',
    primaryTrait: 'strategy',
    summary:
      'Your edge is structured judgment under pressure—weighing long-term compounding over short-term noise.',
    tracks: ['Management & Technology Consulting', 'Product Strategy', 'Public Policy & Economics'],
  },
  {
    code: 'ARCH-IMP',
    title: 'Human-Centered Impact Leader',
    primaryTrait: 'empathy',
    summary:
      'You anchor innovation in trust, accessibility, and measurable human outcomes across Bharat and beyond.',
    tracks: ['Civic & EdTech Leadership', 'Healthcare Innovation', 'Social Impact & Design'],
  },
  {
    code: 'ARCH-POL',
    title: 'Creative Future Polymath',
    primaryTrait: 'creativity',
    summary:
      'You bridge storytelling, interactive design, and technology to make complex future systems intuitive and unforgettable.',
    tracks: ['Design Engineering & Spatial Media', 'Creator Economy Platforms', 'Brand & Product Experience'],
  },
];

export function buildFutureProfile(
  traitTotals: Record<string, number>,
  totalScore: number
): {
  archetypeTitle: string;
  archetypeCode: string;
  summary: string;
  traits: Record<string, number>;
  recommendedTracks: string[];
} {
  let best = ARCHETYPES[0];
  let bestVal = -1;
  for (const rule of ARCHETYPES) {
    const val = traitTotals[rule.primaryTrait] ?? 0;
    if (val > bestVal) {
      bestVal = val;
      best = rule;
    }
  }

  const normalizedTraits = {
    tech: Math.min(100, (traitTotals.tech ?? 0) * 10 + 30),
    strategy: Math.min(100, (traitTotals.strategy ?? 0) * 10 + 30),
    execution: Math.min(100, (traitTotals.execution ?? 0) * 10 + 30),
    vision: Math.min(100, (traitTotals.vision ?? 0) * 10 + 30),
    empathy: Math.min(100, (traitTotals.empathy ?? 0) * 10 + 30),
    creativity: Math.min(100, (traitTotals.creativity ?? 0) * 10 + 30),
  };

  const readinessTag =
    totalScore >= 85
      ? 'Top-tier 2030 readiness across judgment, speed, and mission clarity.'
      : totalScore >= 65
        ? 'Strong future-readiness with clear strategic foundation.'
        : 'Emerging builder profile ready to sharpen speed and execution.';

  return {
    archetypeTitle: best.title,
    archetypeCode: best.code,
    summary: `${best.summary} ${readinessTag}`,
    traits: normalizedTraits,
    recommendedTracks: best.tracks,
  };
}

export function formatFutureProfileRow(row: {
  archetypeTitle: string;
  archetypeCode: string;
  summary: string;
  traitsJson: string;
  recommendedTracksJson: string;
  certificateCode: string;
  higherEdPlan?: string | null;
  studyDestination?: string | null;
  dreamIndiaUniversity?: string | null;
  dreamAbroadCountry?: string | null;
  dreamAbroadUniversity?: string | null;
}): FutureProfileData {
  const launchpad: CareerLaunchpadData | null =
    row.higherEdPlan && row.studyDestination
      ? {
          higherEdPlan: row.higherEdPlan,
          studyDestination: row.studyDestination as StudyDestinationChoice,
          dreamIndiaUniversity: row.dreamIndiaUniversity ?? null,
          dreamAbroadCountry: row.dreamAbroadCountry ?? null,
          dreamAbroadUniversity: row.dreamAbroadUniversity ?? null,
        }
      : null;

  return {
    archetypeTitle: row.archetypeTitle,
    archetypeCode: row.archetypeCode,
    summary: row.summary,
    traits: JSON.parse(row.traitsJson),
    recommendedTracks: JSON.parse(row.recommendedTracksJson),
    certificateCode: row.certificateCode,
    launchpad,
  };
}
