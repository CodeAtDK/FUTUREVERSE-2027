import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Flame,
  Gamepad2,
  Lock,
  ShieldCheck,
  Sparkles,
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

const FAQS = [
  {
    q: 'Who can enter FUTUREVERSE 2027?',
    a: 'Any student currently enrolled in an undergraduate programme at a recognised Indian college or university. You register with a valid email, select your college, and receive a unique Player ID.',
  },
  {
    q: 'Does it cost anything?',
    a: 'No. Entry to the championship is free. You only need a phone or laptop with a browser and a stable connection.',
  },
  {
    q: 'How long does the full game take?',
    a: 'Around 15–25 minutes. You can leave and return — your progress is saved after every level you submit.',
  },
  {
    q: 'How is my score calculated?',
    a: 'Each level has a fixed maximum: 10, 15, 20, 25 and 30 points, totalling 100. Answers are scored on our server, so the score you see is the score recorded.',
  },
  {
    q: 'What if I get disconnected during the Knowledge Arena?',
    a: 'The Arena is timed per question on the server. If you lose connection, your submitted answers stay recorded — unanswered or expired questions simply score zero.',
  },
  {
    q: 'Will I be contacted by universities?',
    a: 'Only if you explicitly ask to be matched, and only after you see which partner would receive your details and which fields you permitted. Saying no changes nothing about your rank or prizes.',
  },
  {
    q: 'How does the college leaderboard work?',
    a: 'A college enters the ranking once at least 10 of its students complete the championship. Its score is the average of its highest 20 eligible players.',
  },
];

const AVATAR_DECK = [
  {
    id: 'nova',
    name: 'Nova',
    role: 'AI & Systems Architect',
    power: 94,
    speed: 88,
    vision: 92,
    perk: 'Scales intelligent public systems',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    role: 'Venture Catalyst',
    power: 90,
    speed: 96,
    vision: 86,
    perk: 'Ships prototypes in days',
  },
  {
    id: 'lumen',
    name: 'Lumen',
    role: 'Impact Strategist',
    power: 88,
    speed: 84,
    vision: 97,
    perk: 'Designs climate & civic breakthroughs',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    role: 'Deep-Tech Pioneer',
    power: 95,
    speed: 82,
    vision: 94,
    perk: 'Engineers space, energy & hardware',
  },
  {
    id: 'vertex',
    name: 'Vertex',
    role: 'Creative Polymath',
    power: 89,
    speed: 91,
    vision: 95,
    perk: 'Fuses code, design & storytelling',
  },
];

export function LandingPage() {
  const [board, setBoard] = useState<LeaderboardPreviewResponse | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeAvatarIdx, setActiveAvatarIdx] = useState(0);

  useEffect(() => {
    apiFetch<LeaderboardPreviewResponse>('/api/leaderboards', {}, 1)
      .then(setBoard)
      .catch(() => {});
  }, []);

  const currentAvatar = AVATAR_DECK[activeAvatarIdx];

  return (
    <div>
      {/* Hero Arena */}
      <section className="relative overflow-hidden border-b border-white/5 pt-7 pb-12 sm:pt-14 sm:pb-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#32d2ff]/35 bg-[#120a24]/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#32d2ff]">
              <span className="h-2 w-2 rounded-full bg-[#2ee59d] shadow-[0_0_8px_#2ee59d]" />
              SEASON 2027 · EDUXMEDIA INDIA
            </div>

            <h1 className="font-display fv-hero-title mt-4 font-bold text-white">
              THE FUTURE IS YOURS TO{' '}
              <span className="bg-gradient-to-r from-[#c084fc] via-[#9353ff] to-[#32d2ff] bg-clip-text text-transparent">
                DESIGN.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#aba3c6] sm:text-lg">
              5 levels. 100 points. India’s mobile-first inter-college digital championship for
              undergraduates — build your cyber avatar, survive the timed Knowledge Arena, and
              launch your 2030 mission right from your phone.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/register"
                className="fv-cta inline-flex w-full items-center justify-center gap-2.5 rounded-full px-7 py-4 text-sm font-bold tracking-wide text-white sm:w-auto"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                Enter the Futureverse
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#levels"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white/90 transition hover:bg-white/[0.09] sm:w-auto"
              >
                <Zap className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                See 5 Levels
              </a>
            </div>

            {/* Compact Gaming Telemetry Bar */}
            <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { num: '05', label: 'LEVELS' },
                { num: '100', label: 'MAX PTS' },
                { num: '02', label: 'BOARDS' },
                { num: '₹0', label: 'ENTRY' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="fv-card rounded-2xl px-2.5 py-2.5 text-center sm:px-4 sm:py-3 sm:text-left"
                >
                  <div className="font-mono-tech text-base font-bold text-white sm:text-xl">
                    {stat.num}
                  </div>
                  <div className="mt-0.5 text-[9px] font-semibold tracking-[0.14em] text-[#aba3c6] sm:text-[10px]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero Right: Interactive Holographic Avatar + Level Ladder Deck */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="relative lg:col-span-5"
          >
            <div className="fv-card overflow-hidden rounded-[28px] p-5 sm:p-6">
              {/* Interactive Avatar Switcher */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#32d2ff]" aria-hidden="true" />
                  <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c084fc]">
                    AVATAR DECK · TAP TO PREVIEW
                  </span>
                </div>
                <span className="font-mono-tech rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  LIVE
                </span>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-[#080412]/80 p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAvatar.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-center gap-4"
                  >
                    <div className="animate-float-slow shrink-0">
                      <AvatarGlyph id={currentAvatar.id} size={64} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-white">
                          {currentAvatar.name}
                        </span>
                        <span className="font-mono-tech rounded-full bg-[#9353ff]/25 px-2.5 py-0.5 text-[10px] font-semibold text-[#c084fc]">
                          L01 · +10 PTS
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[#32d2ff]">{currentAvatar.role}</div>
                      <p className="mt-1 text-xs text-[#aba3c6]">{currentAvatar.perk}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-3.5 grid grid-cols-5 gap-1.5">
                  {AVATAR_DECK.map((av, idx) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setActiveAvatarIdx(idx)}
                      className={`flex flex-col items-center rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                        idx === activeAvatarIdx
                          ? 'border-[#32d2ff] bg-[#9353ff]/25 text-white'
                          : 'border-white/10 bg-white/[0.02] text-white/60 hover:text-white'
                      }`}
                    >
                      <AvatarGlyph id={av.id} size={26} />
                      <span className="mt-1">{av.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact 5-Level Ladder */}
              <div className="mt-4 space-y-2">
                {LEVEL_META.map((lvl) => (
                  <div
                    key={lvl.level}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tech flex h-6 w-6 items-center justify-center rounded-lg bg-[#9353ff]/25 text-[11px] font-bold text-[#c084fc]">
                        {lvl.level}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-white sm:text-sm">
                          {lvl.title}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tech rounded-full border border-[#32d2ff]/30 bg-[#32d2ff]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#32d2ff]">
                      +{lvl.maxPoints}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* The 5 Levels — Swipeable Deck on Mobile, Bento Grid on Desktop */}
      <section id="levels" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#32d2ff]">
              The 5-Stage Arena
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-4xl">
              Five levels. 100 points. Swipe to explore.
            </h2>
          </div>
          <span className="text-xs text-[#aba3c6] md:hidden">Swipe cards →</span>
        </div>

        <div className="fv-snap-row mt-6 md:grid-cols-3 md:gap-4">
          {LEVEL_META.map((lvl, idx) => (
            <motion.div
              key={lvl.level}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`fv-card fv-card-hover fv-snap-item rounded-3xl p-5 sm:p-6 ${
                idx === 0 ? 'md:col-span-2' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs font-semibold tracking-[0.16em] text-[#c084fc]">
                  L0{lvl.level} · {lvl.tag}
                </span>
                <span className="font-mono-tech rounded-full border border-[#32d2ff]/35 bg-[#32d2ff]/10 px-3 py-1 text-xs font-bold text-[#32d2ff]">
                  {lvl.maxPoints} PTS
                </span>
              </div>
              <h3 className="font-display mt-4 text-xl font-bold text-white">{lvl.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#aba3c6]">{lvl.subtitle}</p>
            </motion.div>
          ))}
        </div>

        <div className="fv-card mt-5 flex flex-col items-start justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#32d2ff]">
              FULL RUN REWARD · 100/100
            </div>
            <p className="mt-1 text-sm text-white/90">
              Finish all 5 levels to unlock your Future Profile card, national rank, and QR
              certificate.
            </p>
          </div>
          <Link
            to="/register"
            className="fv-cta inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white sm:w-auto"
          >
            Claim Player ID
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* How it works (#how) */}
      <section id="how" className="border-y border-white/5 bg-white/[0.015] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            How it plays
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-4xl">
            One sitting on your phone. Instant server scoring.
          </h2>

          <div className="fv-snap-row mt-6 md:grid-cols-4 md:gap-4">
            {[
              {
                num: '01',
                title: 'Claim Player ID',
                body: 'Pick your college and mint a unique FV27 Player ID in 30 seconds.',
              },
              {
                num: '02',
                title: 'Play 5 Levels',
                body: 'Avatar, world, 5 crossroads, timed Knowledge Arena, and 2030 Mission.',
              },
              {
                num: '03',
                title: 'Unlock Profile',
                body: 'Server calculates your 100-point score and archetype the second Level 5 ends.',
              },
              {
                num: '04',
                title: 'Rank & Certify',
                body: 'Climb Individual & College boards and download your QR-verified certificate.',
              },
            ].map((step) => (
              <div key={step.num} className="fv-card fv-snap-item rounded-3xl p-5">
                <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#32d2ff]">
                  STEP {step.num}
                </span>
                <h3 className="font-display mt-2.5 text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#aba3c6]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Leaderboards (#rankings) */}
      <section id="rankings" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#32d2ff]">
              Two Leaderboards
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-4xl">
              Your rank. Your college’s rank.
            </h2>
          </div>
          <Link
            to="/leaderboard/individual"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.08]"
          >
            Open Live Board
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="fv-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Individual Leaderboard
              </h3>
              <Trophy className="h-5 w-5 text-[#c084fc]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">
              National ranking by total score across all 5 levels.
            </p>
            <div className="mt-4 space-y-2">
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
                  Live rankings appear the moment the first player completes Level 5.
                </div>
              )}
            </div>
          </div>

          <div className="fv-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">College Leaderboard</h3>
              <Users className="h-5 w-5 text-[#32d2ff]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">
              Unlocks at 10 finishers · Ranked by Top-20 average.
            </p>
            <div className="mt-4 space-y-2">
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
                          {row.participantCount} participants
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
                  Rally 10 classmates to unlock your college on the national leaderboard!
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Prizes & Consent Privacy */}
      <section id="prizes" className="border-y border-white/5 bg-white/[0.015] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="fv-card rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#c084fc]">
                <Award className="h-4 w-4" aria-hidden="true" />
                PRIZES &amp; CERTIFICATES
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-white">
                Play for the title. Leave with proof.
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:text-sm">
                {[
                  'National Champion',
                  'National Runner-Up',
                  'Top 10 Finalists',
                  'College Champion Shield',
                ].map((tier) => (
                  <div
                    key={tier}
                    className="rounded-2xl border border-white/10 bg-black/25 px-3.5 py-3 font-semibold text-white"
                  >
                    {tier}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#aba3c6] sm:text-sm">
                Every finisher receives an instant QR-verified digital certificate. Prize
                eligibility never depends on marketing consent.
              </p>
            </div>

            <div id="privacy" className="fv-card rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#32d2ff]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                CONSENT-FIRST EDUCATION MATCHING
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-white">
                Optional. Off by default.
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs text-white/85 sm:text-sm">
                {[
                  'See the exact partner university and contact method first.',
                  'Tick only the data fields you want to share.',
                  'Withdraw permission anytime with one tap.',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2ee59d]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center gap-2 text-xs text-[#aba3c6]">
                <ShieldCheck className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                Zero data shared without explicit recorded consent.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ (#faq) */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
          FAQ
        </p>
        <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-3xl">
          Quick answers before you enter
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
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/5 py-12 text-center sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#32d2ff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            READY FOR 2027?
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
            Claim your Player ID now.
          </h2>
          <div className="mt-6">
            <Link
              to="/register"
              className="fv-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-bold text-white sm:w-auto"
            >
              Start Playing Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
