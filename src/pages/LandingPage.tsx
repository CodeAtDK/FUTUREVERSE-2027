import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Lock,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Users,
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

const AVATAR_PREVIEW = [
  { id: 'nova', name: 'Nova' },
  { id: 'bolt', name: 'Bolt' },
  { id: 'lumen', name: 'Lumen' },
  { id: 'atlas', name: 'Atlas' },
  { id: 'vertex', name: 'Vertex' },
];

export function LandingPage() {
  const [board, setBoard] = useState<LeaderboardPreviewResponse | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<LeaderboardPreviewResponse>('/api/leaderboards', {}, 1)
      .then(setBoard)
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/5 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="fv-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9159f3]/35 bg-[#9159f3]/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#c084fc]">
              <Sparkles className="h-3.5 w-3.5 text-[#3dc8ff]" aria-hidden="true" />
              INDEPENDENT STUDENT CHAMPIONSHIP · EDUXMEDIA
            </div>

            <h1 className="font-display mt-5 text-[40px] font-bold leading-[0.98] text-white sm:text-[60px] lg:text-[68px]">
              THE FUTURE IS YOURS TO{' '}
              <span className="bg-gradient-to-r from-[#c084fc] via-[#9159f3] to-[#3dc8ff] bg-clip-text text-transparent">
                DESIGN.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#a39cb8] sm:text-lg">
              Five levels. One hundred points. An online inter-college competition for
              undergraduate students in India — build an avatar, make life-sized decisions,
              survive the Knowledge Arena and launch your 2030 mission. Played entirely in your
              browser, on any phone.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="fv-cta inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white"
              >
                Enter the Futureverse
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#levels"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-white/85 transition hover:bg-white/[0.08]"
              >
                See the five levels
              </a>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { num: '05', label: 'LEVELS' },
                { num: '100', label: 'MAX SCORE' },
                { num: '02', label: 'LEADERBOARDS' },
                { num: 'Free', label: 'ENTRY FEE' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3"
                >
                  <div className="font-mono-tech text-xl font-bold text-white">{stat.num}</div>
                  <div className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#a39cb8]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#3dc8ff]" aria-hidden="true" />
                Consent-first data handling
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[#c084fc]" aria-hidden="true" />
                Digital certificate for every finisher
              </span>
            </div>
          </motion.div>

          {/* Hero Right: Level Ladder Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative lg:col-span-5"
          >
            <div
              className="animate-aurora pointer-events-none absolute -inset-6 rounded-full bg-[#9159f3]/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="fv-card relative rounded-[28px] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c084fc]">
                    Season 2027
                  </div>
                  <div className="font-display text-lg font-semibold text-white">
                    Level ladder
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono-tech text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {LEVEL_META.map((lvl) => (
                  <div
                    key={lvl.level}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech flex h-7 w-7 items-center justify-center rounded-lg bg-[#9159f3]/20 text-xs font-bold text-[#c084fc]">
                        {lvl.level}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-white">{lvl.title}</div>
                        <div className="text-[10px] font-semibold tracking-[0.16em] text-[#a39cb8]">
                          {lvl.tag}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tech rounded-full border border-[#3dc8ff]/30 bg-[#3dc8ff]/10 px-2.5 py-0.5 text-xs font-semibold text-[#3dc8ff]">
                      +{lvl.maxPoints}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a39cb8]">
                  TOTAL POSSIBLE
                </span>
                <span className="font-mono-tech text-lg font-bold text-white">100/100</span>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2.5">
                <div className="flex -space-x-2">
                  {AVATAR_PREVIEW.map((av) => (
                    <div
                      key={av.id}
                      title={av.name}
                      className="rounded-full bg-[#120b24] ring-2 ring-[#0b0714]"
                    >
                      <AvatarGlyph id={av.id} size={28} />
                    </div>
                  ))}
                </div>
                <span className="text-xs text-[#c084fc]">5 avatars + 1 edge to unlock</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* The Championship (#levels) */}
      <section id="levels" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            The championship
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Five levels. Each one tests a different kind of intelligence.
          </h2>
          <p className="mt-3 text-base text-[#a39cb8]">
            Every level is scored on the server the moment you submit. Points are earned for
            judgement, knowledge and vision — never for speed alone.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {LEVEL_META.map((lvl, idx) => (
            <div
              key={lvl.level}
              className={`fv-card fv-card-hover rounded-3xl p-6 ${
                idx === 0 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#c084fc]">
                  LEVEL 0{lvl.level} · {lvl.tag}
                </span>
                <span className="font-mono-tech rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-bold text-[#3dc8ff]">
                  {lvl.maxPoints} pts
                </span>
              </div>
              <h3 className="font-display mt-4 text-xl font-bold text-white">{lvl.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a39cb8]">{lvl.subtitle}</p>
            </div>
          ))}
        </div>

        <div className="fv-card mt-5 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#3dc8ff]">
              THE FULL RUN · 100/100
            </div>
            <p className="mt-1 text-sm text-white/85">
              Complete all five levels to unlock your Future Profile, national ranking and
              digital certificate.
            </p>
          </div>
          <Link
            to="/register"
            className="fv-cta inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
          >
            Claim Player ID
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* How it works (#how) */}
      <section id="how" className="border-y border-white/5 bg-white/[0.015] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
              How the championship works
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              From registration to certificate in one sitting.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Register & claim your Player ID',
                body: 'Sign up with your email, pick your college, and receive a unique FUTUREVERSE Player ID.',
              },
              {
                num: '02',
                title: 'Play the five levels',
                body: 'Avatar, world, life decisions, the timed Knowledge Arena, and your 2030 mission. Autosaved as you go.',
              },
              {
                num: '03',
                title: 'Get scored instantly',
                body: 'Answers are scored on the server. Your Future Profile unlocks the moment level five closes.',
              },
              {
                num: '04',
                title: 'Rank, certify, and choose',
                body: 'See where you stand nationally and for your college, download your certificate, and opt in to opportunities.',
              },
            ].map((step) => (
              <div key={step.num} className="fv-card rounded-3xl p-5">
                <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#3dc8ff]">
                  {step.num}
                </span>
                <h3 className="font-display mt-3 text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a39cb8]">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="fv-card rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Users className="h-4 w-4 text-[#3dc8ff]" aria-hidden="true" />
                Built for undergraduates
              </div>
              <p className="mt-2 text-sm text-[#a39cb8]">
                Open to students currently enrolled in an undergraduate programme at a recognised
                Indian college or university.
              </p>
            </div>
            <div className="fv-card rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Lock className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                Consent, not fine print
              </div>
              <p className="mt-2 text-sm text-[#a39cb8]">
                Education opportunity matching is optional and always off by default. Nothing is
                shared without your explicit permission.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two Leaderboards (#rankings) */}
      <section id="rankings" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
              Two leaderboards
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Your rank. Your college’s rank. Both matter.
            </h2>
          </div>
          <Link
            to="/leaderboard/individual"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
          >
            Open the live leaderboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="fv-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Individual leaderboard
              </h3>
              <Trophy className="h-5 w-5 text-[#c084fc]" aria-hidden="true" />
            </div>
            <p className="mt-1.5 text-sm text-[#a39cb8]">
              Ranked by total score across all five levels with nickname, college and score.
            </p>
            <div className="mt-4 space-y-2">
              {board && board.individual.length > 0 ? (
                board.individual.slice(0, 4).map((row) => (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs font-bold text-[#3dc8ff]">
                        #{row.rank}
                      </span>
                      <div>
                        <div className="font-semibold text-white">{row.nickname}</div>
                        <div className="text-xs text-[#a39cb8]">{row.collegeName}</div>
                      </div>
                    </div>
                    <span className="font-mono-tech font-bold text-[#c084fc]">
                      {row.totalScore}/100
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-5 text-center text-sm text-[#a39cb8]">
                  Live rankings populate automatically as Season 2027 finishers complete Level 5.
                </div>
              )}
            </div>
          </div>

          <div className="fv-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                College leaderboard
              </h3>
              <Users className="h-5 w-5 text-[#3dc8ff]" aria-hidden="true" />
            </div>
            <p className="mt-1.5 text-sm text-[#a39cb8]">
              Qualifies at 10+ completed players. Ranked by average score of highest 20 eligible
              players.
            </p>
            <div className="mt-4 space-y-2">
              {board && board.colleges.length > 0 ? (
                board.colleges.slice(0, 4).map((row) => (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs font-bold text-[#3dc8ff]">
                        #{row.rank}
                      </span>
                      <div>
                        <div className="font-semibold text-white">{row.collegeName}</div>
                        <div className="text-xs text-[#a39cb8]">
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
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-5 text-center text-sm text-[#a39cb8]">
                  A college enters the official ranking table once 10 of its students finish all
                  five levels.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: '10 to qualify',
              desc: 'A college enters the table at 10 completed players.',
            },
            {
              title: 'Top 20 count',
              desc: "Only the strongest 20 scores lift a college's average.",
            },
            {
              title: 'Verified winners',
              desc: 'Every prize is checked against eligibility before release.',
            },
          ].map((chip) => (
            <div
              key={chip.title}
              className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3.5"
            >
              <div className="text-sm font-semibold text-white">{chip.title}</div>
              <div className="mt-1 text-xs text-[#a39cb8]">{chip.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Recognition & Prizes (#prizes) */}
      <section id="prizes" className="border-y border-white/5 bg-white/[0.015] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            Recognition
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Play for the title. Leave with proof.
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'National champion',
                body: 'The highest total score across India, verified against eligibility rules.',
              },
              {
                title: 'Runner-up',
                body: 'Second place nationally, with a verified score card and public recognition.',
              },
              {
                title: 'Top 10 finalists',
                body: 'The national top ten, featured on the Futureverse honour board.',
              },
              {
                title: 'College champions',
                body: 'The highest-ranked eligible college, plus its top scoring player.',
              },
            ].map((item) => (
              <div key={item.title} className="fv-card rounded-3xl p-5">
                <Trophy className="h-5 w-5 text-[#c084fc]" aria-hidden="true" />
                <h3 className="font-display mt-3 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#a39cb8]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="fv-card mt-6 rounded-3xl p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Every finisher gets a digital certificate
            </h3>
            <p className="mt-2 text-sm text-[#a39cb8]">
              Your certificate carries your name, Player ID, college, final score and national
              rank — generated the moment you finish level five with a public QR verification
              link. Prize eligibility never depends on marketing consent.
            </p>
          </div>
        </div>
      </section>

      {/* Education Opportunity Matching / Privacy (#privacy) */}
      <section id="privacy" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
              Education opportunity matching
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Optional. Consent-first. Off by default.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#a39cb8] sm:text-base">
              Finishing the championship unlocks your Future Profile. If you choose, you can ask
              to be matched with education partners. You never have to — participation, ranking,
              certificates and prizes never depend on choosing to be matched.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { title: 'Indian universities', sub: 'Programmes inside India' },
                { title: 'International universities', sub: 'Study-abroad pathways' },
                { title: 'Both', sub: 'Consider everything' },
                { title: 'No follow-up', sub: 'Nothing is shared' },
              ].map((opt) => (
                <div key={opt.title} className="fv-card rounded-2xl p-4">
                  <div className="text-sm font-semibold text-white">{opt.title}</div>
                  <div className="mt-1 text-xs text-[#a39cb8]">{opt.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="fv-card rounded-3xl p-6 lg:col-span-6">
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#3dc8ff]">
              HOW A REFERRAL ACTUALLY WORKS
            </div>
            <ol className="mt-5 space-y-4">
              {[
                'You see the actual receiving partner and how they would contact you.',
                'You tick exactly which details may be shared — name, college, score, contact.',
                'We record your permission, timestamp, and partner identity before anything moves.',
                'Change your mind any time; withdraw permission and the enquiry closes immediately.',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-white/85">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c084fc]"
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-white/10 pt-4 text-xs text-[#a39cb8]">
              We never sell student data, and no partner receives a student’s information without
              explicit recorded permission.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ (#faq) */}
      <section id="faq" className="border-t border-white/5 bg-white/[0.015] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c084fc]">
            Questions
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white">
            Frequently asked questions
          </h2>

          <div className="mt-8 space-y-3">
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
                    <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-[#a39cb8]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="fv-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold tracking-[0.22em] text-[#3dc8ff]">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            SEASON 2027 IS OPEN
          </div>
          <h2 className="font-display mt-3 text-3xl font-bold text-white sm:text-5xl">
            The future is yours to design.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#a39cb8] sm:text-base">
            Claim your Player ID, play the five levels, and see where you stand against students
            from every corner of India.
          </p>
          <div className="mt-7">
            <Link
              to="/register"
              className="fv-cta inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
            >
              Claim your Player ID
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
