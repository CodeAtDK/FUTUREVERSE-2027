import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  Gamepad2,
  Globe2,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { LEVEL_META } from '@shared/types';
import { apiFetch } from '@/lib/api';
import { AvatarGlyph } from '@/components/brand/AvatarIllustrations';

interface LeaderboardPreviewResponse {
  stats: {
    totalFinishers: number;
    averageScore: number;
    rankedCollegesCount: number;
    activeCollegesCount: number;
  };
  individual: Array<{
    rank: number;
    nickname: string;
    collegeName: string;
    totalScore: number;
  }>;
  colleges: Array<{
    rank: number;
    collegeName: string;
    participantCount: number;
    top20Average: number;
  }>;
}

const AVATAR_CLASSES = [
  {
    id: 'nova',
    name: 'Nova',
    role: 'AI & Systems Architect',
    stats: { strategy: 94, speed: 88, vision: 92 },
    perk: 'Turns massive datasets into intelligent public infrastructure.',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    role: 'Venture Catalyst',
    stats: { strategy: 89, speed: 97, vision: 86 },
    perk: 'Builds working prototypes in days and spots market gaps early.',
  },
  {
    id: 'lumen',
    name: 'Lumen',
    role: 'Impact Strategist',
    stats: { strategy: 91, speed: 84, vision: 97 },
    perk: 'Engineers human-centered climate, education, and civic systems.',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    role: 'Deep-Tech Pioneer',
    stats: { strategy: 93, speed: 82, vision: 95 },
    perk: 'Builds frontier hardware, clean energy, and space mobility.',
  },
  {
    id: 'vertex',
    name: 'Vertex',
    role: 'Creative Polymath',
    stats: { strategy: 88, speed: 92, vision: 95 },
    perk: 'Fuses code, design, and storytelling into breakout products.',
  },
];

const STAGE_ICONS = [Cpu, Globe2, Compass, Zap, Rocket];

const FAQS = [
  {
    q: 'Who can join FUTUREVERSE 2027?',
    a: 'Any undergraduate student enrolled at an Indian college or university. Register free to mint your unique FV27 Player ID.',
  },
  {
    q: 'How long does one full run take?',
    a: 'About 15 minutes on your phone. Each stage saves automatically on the server, and every Player ID gets one official scored run.',
  },
  {
    q: 'How is the Knowledge Arena scored?',
    a: 'Stage 4 draws 5 randomized questions (5 points each) with a 25-second server-verified timer per question.',
  },
  {
    q: 'How does my college unlock the College Leaderboard?',
    a: 'Once 10 students from your college finish all 5 stages, your college enters the ranking using the average of its Top 20 eligible players.',
  },
  {
    q: 'Do I have to share my info with universities?',
    a: 'No. Opportunity matching is optional, off by default, and shown only after your score reveal. Ranks, certificates, and prizes never depend on it.',
  },
];

export function LandingPage() {
  const [board, setBoard] = useState<LeaderboardPreviewResponse | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<LeaderboardPreviewResponse>('/api/leaderboards', {}, 1)
      .then(setBoard)
      .catch(() => {});
  }, []);

  const activeAvatar = AVATAR_CLASSES[selectedIdx];

  return (
    <div>
      {/* 1. Original Centered Arcade Hero */}
      <section className="relative overflow-hidden border-b border-white/5 pt-8 pb-12 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#32d2ff]/35 bg-[#120a24]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#32d2ff]">
              <Swords className="h-3.5 w-3.5 text-[#c084fc]" aria-hidden="true" />
              EDUXMEDIA NATIONAL ARENA · INDIA
            </div>

            <h1 className="font-display fv-hero-title mx-auto mt-5 max-w-4xl font-bold text-white">
              PLAY FOR YOUR{' '}
              <span className="bg-gradient-to-r from-[#c084fc] via-[#9353ff] to-[#32d2ff] bg-clip-text text-transparent">
                CAMPUS.
              </span>{' '}
              DESIGN YOUR 2030.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#aba3c6] sm:text-lg">
              <span className="font-semibold text-white">THE FUTURE IS YOURS TO DESIGN.</span>{' '}
              Battle across 5 mobile-native stages, earn up to 100 points, unlock your Future
              Profile, and put your college on India’s leaderboard.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/register"
                className="fv-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold text-white sm:w-auto"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                Start Official Run (Free)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/leaderboard/individual"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.09] sm:w-auto"
              >
                <Trophy className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                Live Standings
              </Link>
            </div>
          </motion.div>

          {/* Live Arena Ticker Strip */}
          <div className="fv-card mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-4">
            <div>
              <div className="font-mono-tech text-xl font-bold text-white">
                {board?.stats.totalFinishers ?? 0}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                Players Finished
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-xl font-bold text-[#32d2ff]">
                {board?.stats.activeCollegesCount ?? 0}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                Active Colleges
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-xl font-bold text-[#c084fc]">100</div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                Max Points
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-xl font-bold text-[#2ee59d]">₹0</div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aba3c6]">
                Entry Fee
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Character Select Dock (#avatars) */}
      <section id="avatars" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            STAGE 01 PREVIEW · CHARACTER SELECT
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-4xl">
            Pick your 2027 archetype
          </h2>
        </div>

        <div className="fv-card mt-7 rounded-[28px] p-5 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-12">
            {/* Avatar Selector Buttons */}
            <div className="grid grid-cols-5 gap-2 md:col-span-5 md:grid-cols-1">
              {AVATAR_CLASSES.map((av, idx) => {
                const active = idx === selectedIdx;
                return (
                  <motion.button
                    key={av.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedIdx(idx)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition md:flex-row md:gap-3 md:px-4 md:py-3 md:text-left ${
                      active
                        ? 'border-[#32d2ff] bg-[#9353ff]/25 shadow-[0_0_24px_-10px_rgba(50,210,255,0.8)]'
                        : 'border-white/10 bg-white/[0.025] hover:border-white/25'
                    }`}
                  >
                    <AvatarGlyph id={av.id} size={36} />
                    <div>
                      <div className="text-xs font-bold text-white md:text-sm">{av.name}</div>
                      <div className="hidden text-[11px] text-[#aba3c6] md:block">{av.role}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Active Holographic Inspector */}
            <div className="rounded-3xl border border-white/10 bg-[#080412]/85 p-5 sm:p-6 md:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeAvatar.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="animate-float-slow">
                      <AvatarGlyph id={activeAvatar.id} size={74} />
                    </div>
                    <div>
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#32d2ff]">
                        {activeAvatar.role}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-white">
                        {activeAvatar.name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#aba3c6]">
                    {activeAvatar.perk}
                  </p>

                  <div className="mt-5 space-y-3">
                    {Object.entries(activeAvatar.stats).map(([k, val]) => (
                      <div key={k}>
                        <div className="flex justify-between text-xs capitalize">
                          <span className="text-white/80">{k}</span>
                          <span className="font-mono-tech font-bold text-[#c084fc]">{val}</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: val / 100 }}
                            transition={{ duration: 0.4 }}
                            style={{ transformOrigin: 'left' }}
                            className="h-full w-full rounded-full bg-gradient-to-r from-[#9353ff] to-[#32d2ff]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <Link
                      to="/register"
                      className="fv-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                    >
                      Play as {activeAvatar.name}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Connected 5-Stage Quest Map (#levels) */}
      <section id="levels" className="border-y border-white/5 bg-white/[0.015] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#32d2ff]">
              5-STAGE QUEST MAP
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-4xl">
              Every stage unlocks the next.
            </h2>
          </div>

          <div className="relative mt-8 space-y-4">
            {LEVEL_META.map((lvl, idx) => {
              const Icon = STAGE_ICONS[idx] ?? Sparkles;
              return (
                <motion.div
                  key={lvl.level}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="fv-card fv-card-hover flex items-start gap-4 rounded-3xl p-4 sm:items-center sm:p-5"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#32d2ff]/35 bg-[#9353ff]/20 text-[#32d2ff]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-semibold tracking-[0.16em] text-[#c084fc]">
                        STAGE 0{lvl.level} · {lvl.tag}
                      </span>
                      <span className="font-mono-tech rounded-full border border-[#32d2ff]/35 bg-[#32d2ff]/10 px-3 py-0.5 text-xs font-bold text-[#32d2ff]">
                        +{lvl.maxPoints} XP
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-lg font-bold text-white">
                      {lvl.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#aba3c6] sm:text-sm">
                      {lvl.subtitle}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Campus Clash & Live Boards (#rankings) */}
      <section id="rankings" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
              CAMPUS CLASH
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-4xl">
              10 classmates unlock your college.
            </h2>
            <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">
              College rank = average score of your campus’s Top 20 eligible finishers.
            </p>
          </div>
          <Link
            to="/leaderboard/individual"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.08]"
          >
            Full Leaderboards
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="fv-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Top Players</h3>
              <Trophy className="h-5 w-5 text-[#c084fc]" aria-hidden="true" />
            </div>
            <div className="mt-4 space-y-2.5">
              {board && board.individual.length > 0 ? (
                board.individual.slice(0, 4).map((row) => (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs font-bold text-[#32d2ff]">
                        #{row.rank}
                      </span>
                      <div>
                        <div className="font-semibold text-white">{row.nickname}</div>
                        <div className="text-xs text-[#aba3c6]">{row.collegeName}</div>
                      </div>
                    </div>
                    <span className="font-mono-tech font-bold text-[#c084fc]">
                      {row.totalScore}/100
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-black/25 p-5 text-center text-sm text-[#aba3c6]">
                  Be the first student on the Season 2027 board.
                </div>
              )}
            </div>
          </div>

          <div className="fv-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Top Colleges</h3>
              <Users className="h-5 w-5 text-[#32d2ff]" aria-hidden="true" />
            </div>
            <div className="mt-4 space-y-2.5">
              {board && board.colleges.length > 0 ? (
                board.colleges.slice(0, 4).map((row) => (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs font-bold text-[#32d2ff]">
                        #{row.rank}
                      </span>
                      <div>
                        <div className="font-semibold text-white">{row.collegeName}</div>
                        <div className="text-xs text-[#aba3c6]">
                          {row.participantCount} finishers
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tech font-bold text-[#c084fc]">
                      {row.top20Average} avg
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-black/25 p-5 text-center text-sm text-[#aba3c6]">
                  Invite 10 classmates to unlock your college’s official rank.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Rewards, Certificates & Privacy Promise (#prizes) */}
      <section id="prizes" className="border-y border-white/5 bg-white/[0.015] py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-3">
          <div className="fv-card rounded-3xl p-6">
            <Award className="h-6 w-6 text-[#32d2ff]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-lg font-bold text-white">
              QR Digital Certificate
            </h3>
            <p className="mt-2 text-sm text-[#aba3c6]">
              Every finisher gets an instant EduxMedia certificate with Player ID, score, and
              public verification URL.
            </p>
          </div>

          <div className="fv-card rounded-3xl p-6">
            <Trophy className="h-6 w-6 text-[#c084fc]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-lg font-bold text-white">
              National &amp; Campus Prizes
            </h3>
            <p className="mt-2 text-sm text-[#aba3c6]">
              Verified honours for National Champion, Runner-Up, Top 10 Finalists, and Champion
              College.
            </p>
          </div>

          <div id="privacy" className="fv-card rounded-3xl p-6">
            <Lock className="h-6 w-6 text-[#2ee59d]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-lg font-bold text-white">
              Zero-Pressure Consent
            </h3>
            <p className="mt-2 text-sm text-[#aba3c6]">
              University opportunity matching is optional and off by default. Ranks and prizes
              never depend on opting in.
            </p>
          </div>
        </div>
      </section>

      {/* 6. FAQ (#faq) */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="font-display text-center text-2xl font-bold text-white sm:text-3xl">
          Quick FAQ
        </h2>
        <div className="mt-6 space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="fv-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#c084fc] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-5 py-3.5 text-sm leading-relaxed text-[#aba3c6]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="fv-card mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl p-6 text-center sm:flex-row sm:text-left">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2ee59d]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Ready on any Android or desktop browser
            </div>
            <div className="font-display mt-1 text-xl font-bold text-white">
              Mint your FV27 Player ID in 30 seconds.
            </div>
          </div>
          <Link
            to="/register"
            className="fv-cta inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white sm:w-auto"
          >
            Enter Arena
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
