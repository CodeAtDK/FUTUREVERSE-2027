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
  QrCode,
  Rocket,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { LEVEL_META } from '@shared/types';
import { apiFetch } from '@/lib/api';
import { AvatarGlyph, WorldIllustration } from '@/components/brand/AvatarIllustrations';
import { FuturePortalScene } from '@/components/brand/FuturePortalScene';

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
    perk: 'Scales digital public intelligence for a billion citizens.',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    role: 'Venture Catalyst',
    stats: { strategy: 89, speed: 97, vision: 86 },
    perk: 'Ships zero-to-one products in days under real constraints.',
  },
  {
    id: 'lumen',
    name: 'Lumen',
    role: 'Impact Strategist',
    stats: { strategy: 91, speed: 84, vision: 97 },
    perk: 'Designs human-centered climate, education, and civic systems.',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    role: 'Deep-Tech Pioneer',
    stats: { strategy: 93, speed: 82, vision: 95 },
    perk: 'Builds clean energy grids, robotics, and space infrastructure.',
  },
  {
    id: 'vertex',
    name: 'Vertex',
    role: 'Creative Polymath',
    stats: { strategy: 88, speed: 92, vision: 95 },
    perk: 'Fuses design, storytelling, and code into movements people love.',
  },
];

const WORLD_PREVIEWS = [
  { id: 'world_ai', title: 'Sovereign AI & DPI', tag: 'INTELLIGENCE' },
  { id: 'world_climate', title: 'Net-Zero Cities', tag: 'CLIMATE' },
  { id: 'world_fintech', title: 'Borderless Commerce', tag: 'ECONOMY' },
  { id: 'world_bio', title: 'Precision Bio-Health', tag: 'LONGEVITY' },
  { id: 'world_space', title: 'Space & Robotics', tag: 'FRONTIER' },
];

const STAGE_DETAILS = [
  {
    ...LEVEL_META[0],
    icon: Cpu,
    mechanic: 'Pick 1 of 5 cyber avatars + calibrate your hidden edge modifier.',
    reward: 'Unlocks base archetype stats',
  },
  {
    ...LEVEL_META[1],
    icon: Globe2,
    mechanic: 'Choose a 2030 frontier sector and your operating strategy.',
    reward: 'Shapes mission domain',
  },
  {
    ...LEVEL_META[2],
    icon: Compass,
    mechanic: 'Navigate 5 real campus & career dilemmas scored on future-readiness.',
    reward: 'Up to 4 pts per crossroad',
  },
  {
    ...LEVEL_META[3],
    icon: Zap,
    mechanic: '5 randomized rapid-fire questions under a live 25-second server clock.',
    reward: '5 pts per verified answer',
  },
  {
    ...LEVEL_META[4],
    icon: Rocket,
    mechanic: 'Commit to your 90-day pilot blueprint & 2030 vision statement.',
    reward: 'Unlocks Profile + QR Certificate',
  },
];

const DEMO_QUESTION = {
  prompt: 'Which open Indian protocol unbundles digital commerce across buyer and seller apps?',
  options: [
    { id: 'ondc', label: 'ONDC', correct: true },
    { id: 'swift', label: 'SWIFT-IN', correct: false },
    { id: 'fastag', label: 'FASTag', correct: false },
    { id: 'gem', label: 'GeM-Static', correct: false },
  ],
};

const FAQS = [
  {
    q: 'Who is eligible for FUTUREVERSE 2027?',
    a: 'Any undergraduate student enrolled in an Indian college or university. Registration is free and issues a unique FV27 Player ID.',
  },
  {
    q: 'How many attempts do I get?',
    a: 'Each Player ID gets one official scored run across the 5 stages (100 points total). Progress autosaves on the server after each stage.',
  },
  {
    q: 'How does my college appear on the College Leaderboard?',
    a: 'Your college unlocks at 10 completed eligible students and ranks using the arithmetic average of its highest 20 eligible scores.',
  },
  {
    q: 'Is university partner matching mandatory?',
    a: 'Never. Opportunity matching is optional, off by default, and shown only after your score reveal. Ranks and prizes never depend on opting in.',
  },
];

type ConsoleTab = 'avatars' | 'demo' | 'worlds';

export function LandingPage() {
  const [board, setBoard] = useState<LeaderboardPreviewResponse | null>(null);
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('avatars');
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [demoPick, setDemoPick] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<LeaderboardPreviewResponse>('/api/leaderboards', {}, 1)
      .then(setBoard)
      .catch(() => {});
  }, []);

  const activeAvatar = AVATAR_CLASSES[avatarIdx];
  const activeStage = STAGE_DETAILS[stageIdx];
  const StageIcon = activeStage.icon;

  return (
    <div>
      {/* 1. Cyber Lobby Hero */}
      <section className="relative overflow-hidden border-b border-white/10 pt-6 pb-12 sm:pt-12 sm:pb-16">
        <div
          aria-hidden="true"
          className="fv-watermark-text font-display pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 select-none text-[110px] font-bold leading-none sm:text-[210px]"
        >
          2027
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left: Launch Pad */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#22d3ee]/40 bg-[#0d071d]/90 px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-[#22d3ee]">
              <span className="h-2 w-2 rounded-full bg-[#2ee59d] shadow-[0_0_8px_#2ee59d]" />
              [SYS::FV27] · EDUXMEDIA INDIA UG
            </div>

            <h1 className="font-display fv-hero-title mt-4 font-bold uppercase text-white">
              BUILD YOUR{' '}
              <span className="bg-gradient-to-r from-[#c084fc] via-[#9b5cff] to-[#22d3ee] bg-clip-text text-transparent">
                2030
              </span>{' '}
              LEGACY.
            </h1>

            <p className="mt-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#c084fc]">
              THE FUTURE IS YOURS TO DESIGN.
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a59cc4] sm:text-base">
              India’s mobile-first inter-college digital championship. Battle through 5 stages,
              beat the 25-second Knowledge Arena clock, and climb both Individual and Campus
              leaderboards.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="fv-cta fv-hud-cut inline-flex w-full items-center justify-center gap-2.5 px-7 py-4 text-sm font-bold uppercase tracking-wider text-white sm:w-auto"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                Launch Official Run
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/leaderboard/individual"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.08] sm:w-auto"
              >
                <Trophy className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                Live Standings
              </Link>
            </div>

            {/* Compact Telemetry Row */}
            <div className="mt-6 grid grid-cols-4 gap-2">
              {[
                { val: board?.stats.totalFinishers ?? 0, lbl: 'FINISHERS', clr: 'text-white' },
                { val: board?.stats.activeCollegesCount ?? 0, lbl: 'COLLEGES', clr: 'text-[#22d3ee]' },
                { val: '100', lbl: 'MAX PTS', clr: 'text-[#c084fc]' },
                { val: '₹0', lbl: 'ENTRY', clr: 'text-[#2ee59d]' },
              ].map((t) => (
                <div
                  key={t.lbl}
                  className="rounded-2xl border border-white/10 bg-[#0d071d]/85 px-2 py-2.5 text-center"
                >
                  <div className={`font-mono-tech text-lg font-bold ${t.clr}`}>{t.val}</div>
                  <div className="text-[9px] font-semibold tracking-[0.14em] text-[#a59cc4]">
                    {t.lbl}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Multi-Mode Interactive Holo Console */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="fv-hud-panel fv-hud-cut p-4 sm:p-6">
              {/* Console Top Mode Switcher */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <div className="grid w-full grid-cols-3 gap-1.5 rounded-2xl bg-black/40 p-1">
                  {(
                    [
                      { id: 'avatars', label: 'AVATARS' },
                      { id: 'demo', label: 'TRY ARENA' },
                      { id: 'worlds', label: 'WORLDS' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setConsoleTab(t.id)}
                      className={`rounded-xl py-2 font-mono-tech text-[11px] font-bold tracking-wider transition ${
                        consoleTab === t.id
                          ? 'bg-gradient-to-r from-[#7c3aed] to-[#22d3ee] text-white shadow'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 min-h-[280px]">
                <AnimatePresence mode="wait">
                  {consoleTab === 'avatars' && (
                    <motion.div
                      key="tab-avatars"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-black/40 p-4 sm:flex-row">
                        <div className="animate-float-slow">
                          <AvatarGlyph id={activeAvatar.id} size={92} />
                        </div>
                        <div className="min-w-0 flex-1 text-center sm:text-left">
                          <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#22d3ee]">
                            {activeAvatar.role}
                          </div>
                          <h2 className="font-display text-2xl font-bold text-white">
                            {activeAvatar.name}
                          </h2>
                          <p className="mt-1 text-xs leading-relaxed text-[#a59cc4]">
                            {activeAvatar.perk}
                          </p>
                          <div className="mt-3 grid grid-cols-3 gap-2">
                            {Object.entries(activeAvatar.stats).map(([k, v]) => (
                              <div key={k} className="rounded-xl bg-white/[0.04] px-2 py-1.5">
                                <div className="text-[9px] uppercase text-[#a59cc4]">{k}</div>
                                <div className="font-mono-tech text-xs font-bold text-[#c084fc]">
                                  {v}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-5 gap-1.5">
                        {AVATAR_CLASSES.map((av, idx) => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setAvatarIdx(idx)}
                            className={`flex flex-col items-center rounded-xl border py-2 text-[10px] font-bold transition ${
                              idx === avatarIdx
                                ? 'border-[#22d3ee] bg-[#9b5cff]/25 text-white'
                                : 'border-white/10 bg-white/[0.02] text-white/60 hover:text-white'
                            }`}
                          >
                            <AvatarGlyph id={av.id} size={28} />
                            <span className="mt-1">{av.name}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {consoleTab === 'demo' && (
                    <motion.div
                      key="tab-demo"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl border border-white/10 bg-black/40 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] text-[#22d3ee]">
                          LIVE LEVEL 4 SAMPLE · +5 PTS
                        </span>
                        <span className="font-mono-tech text-xs text-[#c084fc]">25s CLOCK</span>
                      </div>
                      <p className="mt-2.5 text-sm font-semibold text-white">
                        {DEMO_QUESTION.prompt}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {DEMO_QUESTION.options.map((opt) => {
                          const picked = demoPick === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDemoPick(opt.id)}
                              className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                picked
                                  ? opt.correct
                                    ? 'border-[#2ee59d] bg-[#2ee59d]/15 text-[#2ee59d]'
                                    : 'border-[#ff4f6d] bg-[#ff4f6d]/15 text-[#ff4f6d]'
                                  : 'border-white/10 bg-white/[0.03] text-white hover:border-[#22d3ee]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                      {demoPick && (
                        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#9b5cff]/20 px-3 py-2 text-xs">
                          <span className="text-white">
                            {DEMO_QUESTION.options.find((o) => o.id === demoPick)?.correct
                              ? 'Correct! ONDC powers open commerce.'
                              : 'Close — ONDC is the open commerce protocol.'}
                          </span>
                          <Link
                            to="/register"
                            className="font-bold text-[#22d3ee] underline underline-offset-2"
                          >
                            Play full run →
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {consoleTab === 'worlds' && (
                    <motion.div
                      key="tab-worlds"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2"
                    >
                      {WORLD_PREVIEWS.map((w) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3">
                            <WorldIllustration id={w.id} />
                            <div>
                              <div className="text-sm font-bold text-white">{w.title}</div>
                              <div className="font-mono-tech text-[10px] text-[#22d3ee]">
                                {w.tag}
                              </div>
                            </div>
                          </div>
                          <span className="font-mono-tech text-xs text-[#c084fc]">L02</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Interactive Stage Circuit Inspector (#levels) */}
      <section id="levels" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col items-center text-center">
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#22d3ee]">
            STAGE CIRCUIT · 100 POINTS TOTAL
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-4xl">
            Inspect the 5 stages
          </h2>
        </div>

        {/* Interactive Stage Selector Bar */}
        <div className="mt-7 grid grid-cols-5 gap-2 sm:gap-3">
          {STAGE_DETAILS.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.level}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`flex flex-col items-center rounded-2xl border px-2 py-3 text-center transition ${
                  active
                    ? 'border-[#22d3ee] bg-gradient-to-b from-[#9b5cff]/35 to-[#22d3ee]/15 text-white shadow-[0_0_24px_-10px_#22d3ee]'
                    : 'border-white/10 bg-white/[0.025] text-white/65 hover:border-white/25 hover:text-white'
                }`}
              >
                <span className="font-mono-tech text-xs font-bold text-[#22d3ee]">
                  0{st.level}
                </span>
                <span className="mt-1 hidden text-xs font-semibold sm:block">{st.tag}</span>
                <span className="font-mono-tech mt-0.5 text-[10px] text-[#c084fc]">
                  {st.maxPoints}pt
                </span>
              </button>
            );
          })}
        </div>

        {/* Single Stage Briefing Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage.level}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="fv-hud-panel mt-4 rounded-3xl p-5 sm:p-8"
          >
            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold text-[#c084fc]">
                  <StageIcon className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
                  STAGE 0{activeStage.level} · {activeStage.tag} · {activeStage.maxPoints} PTS
                </div>
                <h3 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                  {activeStage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a59cc4]">
                  {activeStage.subtitle}
                </p>
                <div className="mt-4 space-y-2 text-xs text-white/90 sm:text-sm">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                    <span>
                      <strong className="text-white">Gameplay:</strong> {activeStage.mechanic}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-[#c084fc]" />
                    <span>
                      <strong className="text-white">Unlock:</strong> {activeStage.reward}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 p-4 md:col-span-5">
                <FuturePortalScene />
                <Link
                  to="/register"
                  className="fv-cta mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wider text-white"
                >
                  Enter Stage 0{activeStage.level}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 3. Campus Clash Versus Strip (#rankings) */}
      <section id="rankings" className="border-y border-white/5 bg-white/[0.015] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
                CAMPUS CLASH · DUAL BOARDS
              </span>
              <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-4xl">
                10 classmates unlock your campus.
              </h2>
            </div>
            <Link
              to="/leaderboard/individual"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.08]"
            >
              Open Full Standings
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="fv-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono-tech text-xs font-bold text-[#22d3ee]">
                  SOLO LEADERBOARD
                </span>
                <Swords className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
              </div>
              <div className="mt-4 space-y-2">
                {board && board.individual.length > 0 ? (
                  board.individual.slice(0, 3).map((r) => (
                    <div
                      key={r.rank}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tech font-bold text-[#22d3ee]">#{r.rank}</span>
                        <div>
                          <div className="font-bold text-white">{r.nickname}</div>
                          <div className="text-xs text-[#a59cc4]">{r.collegeName}</div>
                        </div>
                      </div>
                      <span className="font-mono-tech font-bold text-[#c084fc]">
                        {r.totalScore}/100
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-4 text-center text-sm text-[#a59cc4]">
                    First finishers appear here live.
                  </p>
                )}
              </div>
            </div>

            <div className="fv-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono-tech text-xs font-bold text-[#c084fc]">
                  CAMPUS LEADERBOARD (MIN 10 · TOP-20 AVG)
                </span>
                <Users className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
              </div>
              <div className="mt-4 space-y-2">
                {board && board.colleges.length > 0 ? (
                  board.colleges.slice(0, 3).map((c) => (
                    <div
                      key={c.rank}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tech font-bold text-[#22d3ee]">#{c.rank}</span>
                        <div>
                          <div className="font-bold text-white">{c.collegeName}</div>
                          <div className="text-xs text-[#a59cc4]">
                            {c.participantCount} finishers
                          </div>
                        </div>
                      </div>
                      <span className="font-mono-tech font-bold text-[#c084fc]">
                        {c.top20Average} avg
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-black/30 p-5 text-center text-sm text-[#a59cc4]">
                    Once 10 students from a campus complete Stage 5, their Top-20 average locks
                    onto the national college table.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Finisher Vault: Visual Certificate Mockup + Prizes & Consent (#prizes) */}
      <section id="prizes" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-stretch gap-5 lg:grid-cols-12">
          {/* Visual Certificate Preview */}
          <div className="fv-hud-panel rounded-3xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.16em] text-[#22d3ee]">
                FINISHER REWARD PREVIEW
              </span>
              <QrCode className="h-5 w-5 text-[#c084fc]" aria-hidden="true" />
            </div>
            <div className="mt-4 rounded-2xl border border-[#9b5cff]/40 bg-[#070312] p-5">
              <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#a59cc4]">
                <span>EDUXMEDIA VERIFIED CREDENTIAL</span>
                <span className="text-[#2ee59d]">CERT-27-SAMPLE</span>
              </div>
              <div className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
                Official Championship Certificate
              </div>
              <p className="mt-1.5 text-xs text-[#a59cc4]">
                Issued instantly upon finishing Stage 5 with your Player ID, College, Score,
                National Rank, Future Profile Archetype, and QR verification link.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-mono-tech">
                <span className="rounded-full bg-[#9b5cff]/20 px-3 py-1 text-[#c084fc]">
                  National Champion
                </span>
                <span className="rounded-full bg-[#22d3ee]/15 px-3 py-1 text-[#22d3ee]">
                  Top 10 Finalists
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-white">
                  College Shield
                </span>
              </div>
            </div>
          </div>

          {/* Consent-First Guarantee */}
          <div id="privacy" className="fv-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-[0.16em] text-[#2ee59d]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                CONSENT-FIRST PRIVACY
              </div>
              <h3 className="font-display mt-3 text-xl font-bold text-white">
                Optional University Matching
              </h3>
              <p className="mt-2 text-sm text-[#a59cc4]">
                After your Future Profile unlocks, choose Indian universities, International
                universities, Both, or No follow-up. Partner identity and contact method are shown
                before you ever tick permission.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Participation &amp; prizes never depend on marketing consent.
            </div>
          </div>
        </div>
      </section>

      {/* 5. Compact FAQ (#faq) */}
      <section id="faq" className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
        <h2 className="font-display text-center text-2xl font-bold text-white">Quick FAQ</h2>
        <div className="mt-5 space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="fv-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-semibold text-white"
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
                  <div className="border-t border-white/10 px-5 py-3.5 text-xs leading-relaxed text-[#a59cc4] sm:text-sm">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/register"
            className="fv-cta fv-hud-cut inline-flex w-full items-center justify-center gap-2.5 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white sm:w-auto"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            Mint Player ID &amp; Enter Arena
          </Link>
        </div>
      </section>
    </div>
  );
}
