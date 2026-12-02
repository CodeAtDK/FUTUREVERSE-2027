import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Play, Sparkles, Trophy, Users } from 'lucide-react';
import { LEVEL_META, type FutureProfileData, type ScoreSummary } from '@shared/types';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface DashboardData {
  player: {
    id: string;
    playerCode: string;
    fullName: string;
    nickname: string;
    collegeName: string;
    degree: string;
    graduationYear: number;
  };
  collegeProgress: {
    completedCount: number;
    requiredCount: number;
    qualified: boolean;
    collegeRank: number | null;
  };
  session: {
    status: string;
    currentLevel: number;
  } | null;
  score: ScoreSummary | null;
  individualRank: number | null;
  profile: FutureProfileData | null;
}

export function DashboardPage() {
  const { player, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !player) {
      navigate('/login');
      return;
    }
    if (player) {
      apiFetch<DashboardData>('/api/student/dashboard')
        .then(setData)
        .finally(() => setLoading(false));
    }
  }, [authLoading, player, navigate]);

  if (authLoading || loading || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[#a39cb8]">
        Loading your Futureverse dashboard...
      </div>
    );
  }

  const isCompleted = data.session?.status === 'completed';
  const currentLevel = data.session?.currentLevel ?? 1;
  const collegePct = Math.min(
    100,
    Math.round((data.collegeProgress.completedCount / data.collegeProgress.requiredCount) * 100)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Top Player ID Banner */}
      <div className="fv-hud-panel fv-hud-cut p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3dc8ff]/35 bg-[#3dc8ff]/10 px-3 py-1 font-mono-tech text-xs font-semibold text-[#3dc8ff]">
              PLAYER ID: {data.player.playerCode}
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold text-white sm:text-3xl">
              Welcome, {data.player.nickname}
            </h1>
            <p className="mt-1 text-sm text-[#a39cb8]">
              {data.player.fullName} · {data.player.collegeName} ({data.player.degree},{' '}
              {data.player.graduationYear})
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isCompleted ? (
              <>
                <Link
                  to="/profile"
                  className="fv-cta inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Future Profile
                </Link>
                <Link
                  to="/certificate"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.08]"
                >
                  <Award className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                  Certificate
                </Link>
              </>
            ) : (
              <Link
                to="/play"
                className="fv-cta inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {data.session ? `Resume Level ${currentLevel}` : 'Start Level 1'}
              </Link>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39cb8]">
              Final Score
            </div>
            <div className="font-mono-tech mt-1 text-2xl font-bold text-white">
              {data.score ? `${data.score.totalScore}/100` : '--/100'}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39cb8]">
              National Rank
            </div>
            <div className="font-mono-tech mt-1 text-2xl font-bold text-[#c084fc]">
              {data.individualRank ? `#${data.individualRank}` : 'Unranked'}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39cb8]">
              College Status
            </div>
            <div className="font-mono-tech mt-1 text-lg font-bold text-[#3dc8ff]">
              {data.collegeProgress.qualified
                ? `Rank #${data.collegeProgress.collegeRank ?? '-'}`
                : `${data.collegeProgress.completedCount}/10`}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a39cb8]">
              Official Attempt
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              {isCompleted ? 'Completed' : 'In Progress'}
            </div>
          </div>
        </div>
      </div>

      {/* College Qualification Progress */}
      <div className="fv-card mt-5 rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Users className="h-4 w-4 text-[#3dc8ff]" aria-hidden="true" />
            College Championship Qualification ({data.player.collegeName})
          </div>
          <span className="font-mono-tech text-xs text-[#c084fc]">
            {data.collegeProgress.completedCount} / {data.collegeProgress.requiredCount} completed
            players
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#3dc8ff] transition-all"
            style={{ width: `${collegePct}%` }}
          />
        </div>
        <p className="mt-2.5 text-xs text-[#a39cb8]">
          {data.collegeProgress.qualified
            ? 'Your college is officially ranked on the College Leaderboard (average of top 20 eligible players).'
            : `Invite ${Math.max(0, 10 - data.collegeProgress.completedCount)} more undergraduate classmates to unlock your college on the College Leaderboard!`}
        </p>
      </div>

      {/* 5-Level Ladder */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {LEVEL_META.map((lvl) => {
          const done = isCompleted || currentLevel > lvl.level;
          const active = !isCompleted && currentLevel === lvl.level;
          return (
            <div
              key={lvl.level}
              className={`fv-card rounded-2xl p-4 ${
                active ? 'ring-2 ring-[#9159f3]' : done ? 'border-emerald-400/30' : 'opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-semibold text-[#c084fc]">
                  L0{lvl.level} · {lvl.maxPoints}pt
                </span>
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
              </div>
              <div className="font-display mt-2 text-sm font-bold text-white">{lvl.title}</div>
              <div className="mt-1 text-[11px] text-[#a39cb8]">{lvl.tag}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/leaderboard/individual"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
        >
          <Trophy className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
          Individual Leaderboard
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to="/leaderboard/colleges"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
        >
          <Users className="h-4 w-4 text-[#3dc8ff]" aria-hidden="true" />
          College Leaderboard
        </Link>
      </div>
    </div>
  );
}
