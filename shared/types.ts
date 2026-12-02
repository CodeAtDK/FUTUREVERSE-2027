export type AdminRole = 'super_admin' | 'competition_manager' | 'lead_manager';

export type QuestionType = 'avatar' | 'world' | 'decision' | 'mcq_timed' | 'mission';

export type InterestScope = 'india' | 'international' | 'both' | 'none';

export type StudyDestinationChoice = 'india' | 'abroad' | 'both' | 'undecided';

export interface CareerLaunchpadData {
  higherEdPlan: string;
  studyDestination: StudyDestinationChoice;
  dreamIndiaUniversity?: string | null;
  dreamAbroadCountry?: string | null;
  dreamAbroadUniversity?: string | null;
}

export type ReferralStatus = 'pending' | 'sent' | 'contacted' | 'enrolled' | 'withdrawn';

export type PrizeTier = 'national_champion' | 'runner_up' | 'top_10' | 'college_champion';

export type PrizeVerificationStatus = 'pending' | 'verified' | 'disbursed' | 'rejected';

export interface QuestionOption {
  id: string;
  label: string;
  description?: string;
  tag?: string;
  points: number;
  traits?: Record<string, number>;
  isCorrect?: boolean;
}

export interface ClientQuestion {
  id: string;
  level: number;
  type: QuestionType;
  prompt: string;
  scenarioContext: string | null;
  options: Array<{
    id: string;
    label: string;
    description?: string;
    tag?: string;
  }>;
  timeLimitSeconds: number | null;
  orderIndex: number;
}

export interface PlayerPublic {
  id: string;
  playerCode: string;
  fullName: string;
  nickname: string;
  email: string;
  phone: string;
  collegeId: string;
  collegeName: string;
  degree: string;
  graduationYear: number;
  verificationStatus: string;
  createdAt: string;
}

export interface ScoreSummary {
  sessionId: string;
  level1Score: number;
  level2Score: number;
  level3Score: number;
  level4Score: number;
  level5Score: number;
  totalScore: number;
  durationSeconds: number;
  isEligible: boolean;
  calculatedAt: string;
}

export interface FutureProfileData {
  archetypeTitle: string;
  archetypeCode: string;
  summary: string;
  traits: Record<string, number>;
  recommendedTracks: string[];
  certificateCode: string;
  launchpad?: CareerLaunchpadData | null;
}

export const LEVEL_META = [
  {
    level: 1,
    tag: 'IDENTITY',
    title: 'Build Your Avatar',
    maxPoints: 10,
    subtitle: 'Choose the identity you will carry into 2027. Your avatar sets the tone for every decision ahead.',
  },
  {
    level: 2,
    tag: 'DIRECTION',
    title: 'The World Is Yours',
    maxPoints: 15,
    subtitle: 'Pick the world you want to shape and the way you will shape it. Direction beats speed.',
  },
  {
    level: 3,
    tag: 'JUDGEMENT',
    title: "Life's Big Decisions",
    maxPoints: 20,
    subtitle: 'Five real crossroads. Every choice is scored on how future-ready it is — not on being safe.',
  },
  {
    level: 4,
    tag: 'SPEED',
    title: 'Knowledge Arena',
    maxPoints: 25,
    subtitle: 'Five timed questions. Five points each. The clock is part of the test.',
  },
  {
    level: 5,
    tag: 'VISION',
    title: 'Your 2030 Mission',
    maxPoints: 30,
    subtitle: 'Turn everything you chose into one mission for 2030 — and leave your mark on the Futureverse.',
  },
] as const;

export const COLLEGE_MIN_PARTICIPANTS = 10;
export const COLLEGE_TOP_N_AVERAGE = 20;
