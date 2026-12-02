import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Trophy, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface LeaderboardData {
  stats: {
    totalFinishers: number;
    averageScore: number;
    rankedCollegesCount: number;
    activeCollegesCount: number;
  };
  individual: Array<{
    rank: number;
    playerCode: string;
    nickname: string;
    collegeName: string;
    totalScore: number;
    durationSeconds: number;
  }>;
  colleges: Array<{
    rank: number;
    collegeId: string;
    collegeName: string;
    city: string;
    participantCount: number;
    top20Average: number;
    topScore: number;
  }>;
  qualifyingSoon: Array<{
    collegeId: string;
    collegeName: string;
    city: string;
    participantCount: number;
    top20Average: number;
  }>;
}

export function LeaderboardPage() {
  const location = useLocation();
  const isCollegeTab = location.pathname.includes('/colleges');
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    apiFetch<LeaderboardData>('/api/leaderboards')
      .then(setData)
      .catch(() => {});
  }, []);

  const q = query.trim().toLowerCase();
  const filteredIndividual = (data?.individual ?? []).filter(
    (r) =>
      !q ||
      r.nickname.toLowerCase().includes(q) ||
      r.collegeName.toLowerCase().includes(q) ||
      r.playerCode.toLowerCase().includes(q)
  );
  const filteredColleges = (data?.colleges ?? []).filter(
    (c) => !q || c.collegeName.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            FUTUREVERSE 2027 · LIVE RANKINGS
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold text-white sm:text-4xl">
            {isCollegeTab ? 'College Leaderboard' : 'Individual Leaderboard'}
          </h1>
          <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">
            {isCollegeTab
              ? 'Minimum 10 eligible finishers to qualify. Ranked by average score of top 20 eligible players.'
              : 'Ranked by server-verified score out of 100 (faster completion time breaks ties).'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Link
            to="/leaderboard/individual"
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
              !isCollegeTab
                ? 'fv-cta text-white'
                : 'border border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]'
            }`}
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            Individual
          </Link>
          <Link
            to="/leaderboard/colleges"
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
              isCollegeTab
                ? 'fv-cta text-white'
                : 'border border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Colleges
          </Link>
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {[
          { val: data?.stats.totalFinishers ?? 0, label: 'FINISHERS', color: 'text-white' },
          { val: data?.stats.averageScore ?? 0, label: 'AVG. SCORE', color: 'text-[#32d2ff]' },
          { val: data?.stats.rankedCollegesCount ?? 0, label: 'RANKED COLLEGES', color: 'text-[#c084fc]' },
          { val: data?.stats.activeCollegesCount ?? 0, label: 'COLLEGES PLAYING', color: 'text-white' },
        ].map((st) => (
          <div key={st.label} className="fv-card rounded-2xl p-3.5 sm:p-4">
            <div className={`font-mono-tech text-xl font-bold sm:text-2xl ${st.color}`}>{st.val}</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#aba3c6]">
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mt-5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Filter leaderboard"
          id="leaderboard-filter"
          name="leaderboard-filter"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isCollegeTab
              ? 'Search college name or city...'
              : 'Search nickname, college, or Player ID...'
          }
          className="fv-input pl-10 text-sm"
        />
      </div>

      {/* Leaderboard List (Mobile Gaming Cards + Desktop Table) */}
      <div className="fv-card mt-5 overflow-hidden rounded-3xl">
        {!isCollegeTab ? (
          filteredIndividual.length > 0 ? (
            <>
              {/* Mobile Cards */}
              <div className="divide-y divide-white/10 md:hidden">
                {filteredIndividual.map((row, idx) => (
                  <motion.div
                    key={row.playerCode}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(0.3, idx * 0.03) }}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`font-mono-tech flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          row.rank === 1
                            ? 'bg-amber-400/20 text-amber-300'
                            : row.rank <= 3
                              ? 'bg-[#32d2ff]/20 text-[#32d2ff]'
                              : 'bg-white/10 text-white/80'
                        }`}
                      >
                        #{row.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">{row.nickname}</div>
                        <div className="truncate text-xs text-[#aba3c6]">{row.collegeName}</div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-mono-tech text-sm font-bold text-[#c084fc]">
                        {row.totalScore}/100
                      </div>
                      <div className="font-mono-tech text-[10px] text-white/45">
                        {row.playerCode}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Desktop Table */}
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="ind-board-caption"
                className="fv-table-region hidden max-h-[540px] md:block"
              >
                <table className="fv-table text-left text-sm">
                  <caption id="ind-board-caption" className="sr-only">
                    Individual student leaderboard
                  </caption>
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Nickname</th>
                      <th className="px-5 py-3.5">College</th>
                      <th className="px-5 py-3.5 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredIndividual.map((row) => (
                      <tr key={row.playerCode} className="hover:bg-white/[0.03]">
                        <th scope="row" className="font-mono-tech px-5 py-3.5 font-bold text-[#32d2ff]">
                          #{row.rank}
                        </th>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-white">{row.nickname}</div>
                          <div className="font-mono-tech text-[11px] text-white/45">
                            {row.playerCode}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#aba3c6]">{row.collegeName}</td>
                        <td className="font-mono-tech px-5 py-3.5 text-right font-bold text-[#c084fc]">
                          {row.totalScore}/100
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-10 text-center">
              <h2 className="font-display text-xl font-bold text-white">
                The board opens with the first finisher
              </h2>
              <p className="mt-2 text-sm text-[#aba3c6]">
                No matching finishers yet. Be the first name on the board.
              </p>
              <Link
                to="/register"
                className="fv-cta mt-5 inline-flex rounded-full px-6 py-3 text-sm font-bold text-white"
              >
                Enter the championship
              </Link>
            </div>
          )
        ) : filteredColleges.length > 0 ? (
          <>
            <div className="divide-y divide-white/10 md:hidden">
              {filteredColleges.map((col) => (
                <div
                  key={col.collegeId}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="font-mono-tech flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#32d2ff]/20 text-xs font-bold text-[#32d2ff]">
                      #{col.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">{col.collegeName}</div>
                      <div className="text-xs text-[#aba3c6]">
                        {col.participantCount} players · {col.city}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-tech shrink-0 text-sm font-bold text-[#c084fc]">
                    {col.top20Average} avg
                  </div>
                </div>
              ))}
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="col-board-caption"
              className="fv-table-region hidden max-h-[540px] md:block"
            >
              <table className="fv-table text-left text-sm">
                <caption id="col-board-caption" className="sr-only">
                  College leaderboard
                </caption>
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">College Name</th>
                    <th className="px-5 py-3.5 text-right">Participants</th>
                    <th className="px-5 py-3.5 text-right">Avg. Top 20</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredColleges.map((col) => (
                    <tr key={col.collegeId} className="hover:bg-white/[0.03]">
                      <th scope="row" className="font-mono-tech px-5 py-3.5 font-bold text-[#32d2ff]">
                        #{col.rank}
                      </th>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-white">{col.collegeName}</div>
                        <div className="text-xs text-[#aba3c6]">{col.city}</div>
                      </td>
                      <td className="font-mono-tech px-5 py-3.5 text-right text-white">
                        {col.participantCount}
                      </td>
                      <td className="font-mono-tech px-5 py-3.5 text-right font-bold text-[#c084fc]">
                        {col.top20Average}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-10 text-center">
            <h2 className="font-display text-xl font-bold text-white">
              No college has qualified yet
            </h2>
            <p className="mt-2 text-sm text-[#aba3c6]">
              Ten finishers from one college unlock its place in the table. Get your classmates
              in.
            </p>
            <Link
              to="/register"
              className="fv-cta mt-5 inline-flex rounded-full px-6 py-3 text-sm font-bold text-white"
            >
              Register your college
            </Link>
          </div>
        )}
      </div>

      {/* Qualifying soon colleges */}
      {isCollegeTab && data && data.qualifyingSoon.length > 0 && (
        <div className="fv-card mt-6 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-white">
            Colleges Approaching Qualification (Under 10 Finishers)
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.qualifyingSoon.slice(0, 6).map((c) => (
              <div
                key={c.collegeId}
                className="rounded-2xl border border-white/10 bg-black/25 p-3.5 text-sm"
              >
                <div className="font-semibold text-white">{c.collegeName}</div>
                <div className="mt-1 flex justify-between text-xs text-[#aba3c6]">
                  <span>{c.participantCount}/10 completed</span>
                  <span className="font-mono-tech text-[#32d2ff]">Avg {c.top20Average}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
