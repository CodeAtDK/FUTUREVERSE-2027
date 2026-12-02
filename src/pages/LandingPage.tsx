import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  ChevronDown,
  Compass,
  Cpu,
  Gamepad2,
  Globe2,
  Lock,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { LEVEL_META } from '@shared/types';
import { apiFetch } from '@/lib/api';
import { ArenaHorizonArt } from '@/components/brand/ArenaHorizonArt';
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

const AVATAR_CARDS = [
  {
    id: 'nova',
    code: 'FV-01',
    name: 'Nova',
    role: 'AI Systems',
    rating: '94',
    perk: 'Builds sovereign intelligence & public digital rails.',
    stats: ['Tech +3', 'Strategy +2'],
    accent: '#00e5ff',
  },
  {
    id: 'bolt',
    code: 'FV-02',
    name: 'Bolt',
    role: 'Venture Catalyst',
    rating: '96',
    perk: 'Launches zero-to-one products under campus constraints.',
    stats: ['Velocity +3', 'Execution +2'],
    accent: '#f472b6',
  },
  {
    id: 'lumen',
    code: 'FV-03',
    name: 'Lumen',
    role: 'Impact Lead',
    rating: '95',
    perk: 'Designs human-centered climate & education breakthroughs.',
    stats: ['Design +3', 'Empathy +2'],
    accent: '#38bdf8',
  },
  {
    id: 'atlas',
    code: 'FV-04',
    name: 'Atlas',
    role: 'Deep-Tech',
    rating: '94',
    perk: 'Engineers clean grids, robotics & orbital hardware.',
    stats: ['Hardware +3', 'Systems +2'],
    accent: '#818cf8',
  },
  {
    id: 'vertex',
    code: 'FV-05',
    name: 'Vertex',
    role: 'Polymath',
    rating: '93',
    perk: 'Combines code, storytelling & interactive product craft.',
    stats: ['Craft +3', 'Story +2'],
    accent: '#e879f9',
  },
];

const STAGE_ICONS = [Cpu, Globe2, Compass, Zap, Rocket];

const SAMPLE_QUIZ = {
  question: 'Which Indian stack powers instant mobile bank-to-bank payments?',
  options: [
    { id: 'upi', label: 'UPI', ok: true },
    { id: 'swift', label: 'SWIFT-IN', ok: false },
    { id: 'sebi', label: 'SEBI-Net', ok: false },
    { id: 'fast', label: 'FASTag', ok: false },
  ],
};

const FAQS = [
  {
    q: 'Who can enter FUTUREVERSE 2027?',
    a: 'All undergraduate students enrolled in recognised Indian colleges or universities. Entry is free and gives one official scored run per FV27 Player ID.',
  },
  {
    q: 'How are colleges ranked?',
    a: 'A college unlocks on the College Leaderboard once 10 eligible students complete all 5 levels, scored by the average of its highest 20 eligible players.',
  },
  {
    q: 'What happens if I lose connection during the Knowledge Arena?',
    a: 'Submitted answers remain saved on the server; each Level 4 question enforces a 25-second server timer.',
  },
  {
    q: 'Do I have to share my details with university partners?',
    a: 'No. Education matching is optional, off by default, and shown only after you unlock your Future Profile. Ranks, certificates, and prizes never depend on consent.',
  },
];

export function LandingPage() {
  const [board, setBoard] = useState<LeaderboardPreviewResponse | null>(null);
  const [activeAvatarIdx, setActiveAvatarIdx] = useState(0);
  const [samplePick, setSamplePick] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<LeaderboardPreviewResponse>('/api/leaderboards', {}, 1)
      .then(setBoard)
      .catch(() => {});
  }, []);

  const currentAvatar = AVATAR_CARDS[activeAvatarIdx];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 pt-4 pb-12 sm:space-y-8 sm:px-6 sm:pt-6">
      {/* 1. Full-Bleed Arena Skyline Launchpad Banner */}
      <section className="fv-hud-panel relative overflow-hidden rounded-3xl">
        <div className="relative flex min-h-[12rem] w-full flex-col justify-between gap-6 overflow-hidden border-b border-white/10 p-4 sm:min-h-[15rem] sm:p-6">
          <div className="pointer-events-none absolute inset-0">
            <ArenaHorizonArt />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060612] via-[#060612]/40 to-transparent" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00e5ff]/40 bg-[#05050d]/85 px-3 py-1 font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#00e5ff]">
              <span className="h-2 w-2 rounded-full bg-[#2ee59d] shadow-[0_0_8px_#2ee59d]" />
              EDUXMEDIA CHAMPIONSHIP · INDIA UG
            </span>
            <span className="rounded-full border border-white/15 bg-[#05050d]/85 px-3 py-1 font-mono-tech text-[10px] font-semibold text-[#c4b5fd]">
              5 LEVELS · 100 PTS · FREE
            </span>
          </div>

          <div className="relative z-10">
            <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#00e5ff]">
              THE FUTURE IS YOURS TO DESIGN.
            </p>
            <h1 className="font-display fv-hero-title mt-1 font-extrabold uppercase text-white">
              INDIA’S{' '}
              <span className="bg-gradient-to-r from-[#00e5ff] via-[#a78bfa] to-[#c4b5fd] bg-clip-text text-transparent">
                2030
              </span>{' '}
              DIGITAL ARENA
            </h1>
          </div>
        </div>

        {/* Bottom Launch Command Bar */}
        <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-6">
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-5">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center sm:text-left">
              <div className="font-mono-tech text-base font-bold text-white sm:text-lg">
                {board?.stats.totalFinishers ?? 0}
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9ca3c9]">
                Finishers
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center sm:text-left">
              <div className="font-mono-tech text-base font-bold text-[#00e5ff] sm:text-lg">
                {board?.stats.activeCollegesCount ?? 0}
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9ca3c9]">
                Colleges
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center sm:text-left">
              <div className="font-mono-tech text-base font-bold text-[#c4b5fd] sm:text-lg">
                100
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9ca3c9]">
                Max Score
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              to="/register"
              className="fv-cta inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white"
            >
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              Claim Player ID &amp; Play
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/leaderboard/individual"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.09]"
            >
              <Trophy className="h-4 w-4 text-[#00e5ff]" aria-hidden="true" />
              Standings
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Game Hub Bento: Collector Avatar Forge + Live Mini-Quiz Sampler */}
      <section id="avatars" className="grid gap-5 lg:grid-cols-12">
        {/* Left: Holographic Collector Card Showcase */}
        <div className="fv-foil-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#00e5ff]">
                LEVEL 01 · AVATAR ROSTER
              </span>
              <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
                Choose Your Fighter
              </h2>
            </div>
            <span className="font-mono-tech rounded-lg border border-[#c4b5fd]/30 bg-[#8b5cf6]/20 px-2.5 py-1 text-xs font-bold text-[#c4b5fd]">
              OVR {currentAvatar.rating}
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/12 bg-[#05050d]/90 p-4 sm:p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAvatar.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:gap-5"
              >
                <div className="relative shrink-0 animate-float-slow">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 rounded-3xl opacity-45 blur-xl"
                    style={{ background: currentAvatar.accent }}
                  />
                  <AvatarGlyph
                    id={currentAvatar.id}
                    fluid
                    alt={`${currentAvatar.name} 3D cyber avatar portrait`}
                    className="relative h-36 w-36 sm:h-40 sm:w-40"
                  />
                  <span
                    className="font-mono-tech absolute bottom-2 left-2 rounded-md border border-white/15 bg-[#05050d]/85 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-sm"
                  >
                    {currentAvatar.code}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between text-center sm:text-left">
                  <div>
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span
                        className="font-mono-tech text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: currentAvatar.accent }}
                      >
                        {currentAvatar.role}
                      </span>
                      <span className="text-white/20" aria-hidden="true">
                        •
                      </span>
                      <span className="font-mono-tech text-[10px] font-semibold text-[#b4bce0]">
                        ARENA CLASS
                      </span>
                    </div>

                    <h3 className="font-display mt-1 text-2xl font-bold text-white sm:text-[1.7rem]">
                      {currentAvatar.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#a8b0d3]">
                      {currentAvatar.perk}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                      {currentAvatar.stats.map((stat) => (
                        <span
                          key={stat}
                          className="font-mono-tech rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#d9dcff]"
                        >
                          {stat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex justify-center sm:justify-start">
                    <Link
                      to="/register"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#00e5ff]/35 bg-[#00e5ff]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#00e5ff] transition hover:border-[#00e5ff]/65 hover:bg-[#00e5ff]/20 hover:text-white"
                    >
                      Select {currentAvatar.name} in Level 1
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-3.5 grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {AVATAR_CARDS.map((av, idx) => {
              const active = idx === activeAvatarIdx;
              return (
                <motion.button
                  key={av.id}
                  type="button"
                  aria-pressed={active}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveAvatarIdx(idx)}
                  className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition sm:rounded-2xl ${
                    active
                      ? 'border-[#00e5ff] bg-[#00e5ff]/15 text-white shadow-[0_0_24px_-8px_rgba(0,229,255,0.72)]'
                      : 'border-white/10 bg-[#070712] text-white/70 opacity-85 hover:border-white/25 hover:text-white hover:opacity-100'
                  }`}
                >
                  <div className="relative w-full overflow-hidden">
                    <AvatarGlyph id={av.id} fluid frame="bleed" className="w-full" />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]"
                      />
                    )}
                  </div>
                  <div className="flex w-full items-center justify-center border-t border-white/10 bg-[#05050d]/95 px-1 py-1.5 sm:justify-between sm:px-2 sm:py-2">
                    <span className="truncate text-[11px] font-bold tracking-tight sm:text-xs">
                      {av.name}
                    </span>
                    <span className="font-mono-tech hidden text-[9px] font-bold text-[#00e5ff] sm:inline">
                      {av.rating}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right: Playable Knowledge Arena Quick Sample */}
        <div className="fv-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#c4b5fd]">
                QUICK PLAY · LEVEL 04 SAMPLE
              </span>
              <span className="font-mono-tech rounded-md bg-[#00e5ff]/15 px-2 py-0.5 text-[10px] font-bold text-[#00e5ff]">
                25s TIMER
              </span>
            </div>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white">
              Test Your Speed
            </h2>
            <p className="mt-3 text-sm font-medium text-white/90">{SAMPLE_QUIZ.question}</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SAMPLE_QUIZ.options.map((opt) => {
                const chosen = samplePick === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSamplePick(opt.id)}
                    className={`rounded-xl border px-3 py-3 text-left text-xs font-bold transition ${
                      chosen
                        ? opt.ok
                          ? 'border-[#2ee59d] bg-[#2ee59d]/15 text-[#2ee59d]'
                          : 'border-[#ff4f6d] bg-[#ff4f6d]/15 text-[#ff4f6d]'
                        : 'border-white/15 bg-white/[0.03] text-white hover:border-[#00e5ff]'
                    }`}
                  >
                    {opt.label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-3.5 text-xs">
            {samplePick ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#c4b5fd]">
                  {SAMPLE_QUIZ.options.find((o) => o.id === samplePick)?.ok
                    ? '+5 pts! Ready for the real Arena?'
                    : 'Answer: UPI! Try the real 5-stage run.'}
                </span>
                <Link to="/register" className="font-bold text-[#00e5ff]">
                  Start →
                </Link>
              </div>
            ) : (
              <span className="text-[#9ca3c9]">
                Tap an answer above to preview Level 04 scoring.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* 3. Horizontal Mission Cards (#levels) */}
      <section id="levels" className="space-y-4">
        <div className="flex items-end justify-between px-1">
          <div>
            <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#00e5ff]">
              5 GAME STAGES · 100 POINTS
            </span>
            <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              Mission Lineup
            </h2>
          </div>
          <span className="text-xs text-[#9ca3c9] md:hidden">Swipe →</span>
        </div>

        <div className="fv-snap-row md:grid-cols-5 md:gap-3">
          {LEVEL_META.map((lvl, idx) => {
            const Icon = STAGE_ICONS[idx] ?? Sparkles;
            return (
              <div
                key={lvl.level}
                className="fv-card fv-card-hover fv-snap-item flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00e5ff]/30 bg-[#00e5ff]/10 text-[#00e5ff]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono-tech rounded-md bg-[#8b5cf6]/25 px-2 py-0.5 text-[11px] font-bold text-[#c4b5fd]">
                      +{lvl.maxPoints} PT
                    </span>
                  </div>
                  <div className="mt-3 font-mono-tech text-[10px] font-semibold tracking-wider text-[#00e5ff]">
                    LVL 0{lvl.level} · {lvl.tag}
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-white">
                    {lvl.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3c9]">{lvl.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Campus Battleground & Rewards Bento (#rankings + #prizes) */}
      <section id="rankings" className="grid gap-5 lg:grid-cols-12">
        <div className="fv-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#c4b5fd]">
                LIVE CAMPUS BATTLEGROUND
              </span>
              <h2 className="font-display mt-1 text-xl font-bold text-white">
                Individual &amp; College Standings
              </h2>
            </div>
            <Link
              to="/leaderboard/individual"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00e5ff]/35 bg-[#00e5ff]/10 px-3.5 py-2 text-xs font-bold text-[#00e5ff] hover:bg-[#00e5ff]/20"
            >
              View Full Board
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-white/80">
                <Trophy className="h-3.5 w-3.5 text-[#c4b5fd]" aria-hidden="true" />
                TOP FINISHERS
              </div>
              <div className="space-y-2">
                {board && board.individual.length > 0 ? (
                  board.individual.slice(0, 3).map((r) => (
                    <div
                      key={r.rank}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-white">
                        <span className="font-mono-tech mr-2 text-[#00e5ff]">#{r.rank}</span>
                        {r.nickname}
                      </span>
                      <span className="font-mono-tech font-bold text-[#c4b5fd]">
                        {r.totalScore}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-[#9ca3c9]">
                    Waiting for first finishers.
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-white/80">
                <Users className="h-3.5 w-3.5 text-[#00e5ff]" aria-hidden="true" />
                TOP COLLEGES (10+ MIN)
              </div>
              <div className="space-y-2">
                {board && board.colleges.length > 0 ? (
                  board.colleges.slice(0, 3).map((c) => (
                    <div
                      key={c.rank}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-white">
                        <span className="font-mono-tech mr-2 text-[#00e5ff]">#{c.rank}</span>
                        {c.collegeName}
                      </span>
                      <span className="font-mono-tech font-bold text-[#c4b5fd]">
                        {c.top20Average}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-[#9ca3c9]">
                    10 finishers unlock your campus. Top 20 scores average.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Digital Credential & Consent Guarantee */}
        <div id="prizes" className="fv-foil-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#00e5ff]">
                FINISHERS VAULT
              </span>
              <QrCode className="h-5 w-5 text-[#c4b5fd]" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white">
              QR Certificate + Prizes
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#9ca3c9] sm:text-sm">
              Every finisher unlocks a verifiable QR digital certificate, Future Profile archetype,
              and eligibility for National Champion, Runner-Up, Top 10 &amp; College Shield awards.
            </p>
          </div>

          <div
            id="privacy"
            className="mt-4 rounded-2xl border border-[#2ee59d]/30 bg-[#2ee59d]/10 p-3.5 text-xs text-emerald-100"
          >
            <div className="flex items-center gap-2 font-bold text-[#2ee59d]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Consent-First Education Matching
            </div>
            <p className="mt-1 text-emerald-100/85">
              Optional Indian/International university matching is off by default and never affects
              rankings or prizes.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Compact FAQ Accordion (#faq) */}
      <section id="faq" className="fv-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="font-display text-lg font-bold text-white sm:text-xl">
            Championship Rules &amp; FAQ
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#2ee59d]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Server-timed · Android Mobile Ready
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 md:grid-cols-2">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black/30"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-white sm:text-sm"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#00e5ff] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-[#9ca3c9]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-center">
          <Link
            to="/register"
            className="fv-cta inline-flex w-full items-center justify-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white sm:w-auto"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            Create Player ID &amp; Start
          </Link>
        </div>
      </section>
    </div>
  );
}
