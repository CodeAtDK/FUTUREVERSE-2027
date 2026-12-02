import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Compass, Globe2, GraduationCap, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { LEVEL_META, type CareerLaunchpadData, type ClientQuestion, type StudyDestinationChoice } from '@shared/types';

const HIGHER_ED_PLANS = [
  { id: 'masters_tech', label: "Master's / MS (Tech & AI)", tag: 'POSTGRAD' },
  { id: 'mba_management', label: 'MBA / Management', tag: 'LEADERSHIP' },
  { id: 'research_phd', label: 'Research / PhD / Fellowship', tag: 'FRONTIER' },
  { id: 'industry_role', label: 'High-Growth Industry Role', tag: 'CAREER' },
  { id: 'startup_founder', label: 'Startup / Founder Track', tag: 'VENTURE' },
  { id: 'exploring', label: 'Still Exploring Options', tag: 'OPEN' },
];

const DESTINATION_OPTIONS: Array<{
  id: StudyDestinationChoice;
  label: string;
  desc: string;
}> = [
  { id: 'india', label: 'India', desc: 'Target top Indian universities & tech hubs' },
  { id: 'abroad', label: 'Abroad', desc: 'Target international universities globally' },
  { id: 'both', label: 'Open to Both', desc: 'Comparing Indian & global pathways' },
];

const INDIA_DREAM_PRESETS = [
  'IIM Ahmedabad / B / C',
  'IIT Bombay / Delhi',
  'ISB Hyderabad',
  'FMS Delhi / SRCC',
  'BITS Pilani / IIIT',
];

const ABROAD_COUNTRY_PRESETS = [
  'United States',
  'United Kingdom',
  'Germany',
  'Canada',
  'Singapore',
  'Australia',
];

const ABROAD_UNIV_PRESETS = [
  'MIT / Stanford',
  'Oxford / Cambridge',
  'ETH Zurich / TUM',
  'NUS / NTU Singapore',
  'University of Toronto',
];
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { AvatarGlyph, WorldIllustration } from '@/components/brand/AvatarIllustrations';

interface SessionResponse {
  session: {
    id: string;
    status: string;
    currentLevel: number;
    arenaTotal: number;
    arenaAnswered: number;
  };
  questions: ClientQuestion[];
  answeredQuestionIds: string[];
}

interface ArenaNextResponse {
  done: boolean;
  index?: number;
  total?: number;
  remainingSeconds?: number;
  question?: ClientQuestion;
}

function CountdownRing({ seconds, total = 25 }: { seconds: number; total?: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, seconds / total));
  const offset = circumference * (1 - pct);
  const urgent = seconds <= 6;

  return (
    <div className="relative flex h-14 w-14 items-center justify-center">
      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="4"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={urgent ? '#ff4f64' : '#32d2ff'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.85s linear, stroke 0.25s ease' }}
        />
      </svg>
      <span
        className={`font-mono-tech absolute text-xs font-bold ${
          urgent ? 'text-[#ff4f64]' : 'text-[#32d2ff]'
        }`}
      >
        {seconds}s
      </span>
    </div>
  );
}

export function PlayArenaPage() {
  const { player, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [sessionData, setSessionData] = useState<SessionResponse | null>(null);
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [missionStatement, setMissionStatement] = useState('');
  const [higherEdPlan, setHigherEdPlan] = useState('');
  const [studyDestination, setStudyDestination] = useState<StudyDestinationChoice | ''>('');
  const [dreamIndiaUniversity, setDreamIndiaUniversity] = useState('');
  const [dreamAbroadCountry, setDreamAbroadCountry] = useState('');
  const [dreamAbroadUniversity, setDreamAbroadUniversity] = useState('');
  const [arenaQuestion, setArenaQuestion] = useState<ArenaNextResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(25);
  const [arenaFeedback, setArenaFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadArenaQuestion = useCallback(async () => {
    const next = await apiFetch<ArenaNextResponse>('/api/game/arena/next');
    if (next.done) {
      setArenaQuestion(null);
      setCurrentLevel(5);
    } else {
      setArenaQuestion(next);
      setSecondsLeft(next.remainingSeconds ?? 25);
    }
  }, []);

  const loadSession = useCallback(async () => {
    try {
      const data = await apiFetch<SessionResponse>('/api/game/session');
      if (data.session.status === 'completed') {
        navigate('/profile');
        return;
      }
      setSessionData(data);
      setCurrentLevel(data.session.currentLevel);
      if (data.session.currentLevel === 4) {
        await loadArenaQuestion();
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to start game session.');
    }
  }, [loadArenaQuestion, navigate]);

  useEffect(() => {
    if (!authLoading && !player) {
      navigate('/login');
      return;
    }
    if (player) {
      loadSession();
    }
  }, [authLoading, player, navigate, loadSession]);

  const handleArenaAnswer = useCallback(
    async (optionId: string) => {
      if (!arenaQuestion?.question || submitting) return;
      setSubmitting(true);
      setError('');
      try {
        const res = await apiFetch<{
          pointsAwarded: number;
          isWithinTimeLimit: boolean;
          allArenaDone?: boolean;
        }>('/api/game/arena/answer', {
          method: 'POST',
          body: JSON.stringify({
            questionId: arenaQuestion.question.id,
            selectedOptionId: optionId,
          }),
        });
        setArenaFeedback(
          !res.isWithinTimeLimit
            ? 'Time expired — 0 pts recorded.'
            : res.pointsAwarded > 0
              ? `Locked in! +${res.pointsAwarded} pts`
              : 'Submitted — 0 pts'
        );
        setTimeout(async () => {
          setArenaFeedback(null);
          await loadArenaQuestion();
        }, 650);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to submit answer.');
      } finally {
        setSubmitting(false);
      }
    },
    [arenaQuestion, loadArenaQuestion, submitting]
  );

  useEffect(() => {
    if (currentLevel !== 4 || !arenaQuestion?.question || arenaQuestion.done || arenaFeedback) {
      return;
    }
    if (secondsLeft <= 0) {
      handleArenaAnswer('__TIMEOUT__');
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [currentLevel, arenaQuestion, secondsLeft, arenaFeedback, handleArenaAnswer]);

  if (authLoading || !sessionData) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#aba3c6]">
        Initializing Futureverse Arena...
      </div>
    );
  }

  const levelInfo = LEVEL_META.find((m) => m.level === currentLevel) ?? LEVEL_META[0];
  const levelQuestions = sessionData.questions.filter((q) => q.level === currentLevel);
  const needsIndiaTarget = studyDestination === 'india' || studyDestination === 'both';
  const needsAbroadTarget = studyDestination === 'abroad' || studyDestination === 'both';
  const launchpadReady =
    Boolean(higherEdPlan) &&
    Boolean(studyDestination) &&
    (studyDestination === 'india'
      ? dreamIndiaUniversity.trim().length > 0
      : studyDestination === 'abroad'
        ? dreamAbroadCountry.trim().length > 0 && dreamAbroadUniversity.trim().length > 0
        : studyDestination === 'both'
          ? dreamIndiaUniversity.trim().length > 0 ||
            (dreamAbroadCountry.trim().length > 0 && dreamAbroadUniversity.trim().length > 0)
          : true);

  const allLevelAnswered =
    levelQuestions.every((q) => Boolean(selections[q.id])) &&
    (currentLevel !== 5 || launchpadReady);

  const submitBatchLevel = async () => {
    if (!allLevelAnswered || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const payload = levelQuestions.map((q) => ({
        questionId: q.id,
        selectedOptionId: selections[q.id],
        ...(currentLevel === 5 && q.orderIndex === 2 && missionStatement.trim()
          ? { missionStatement: missionStatement.trim() }
          : {}),
      }));

      const careerLaunchpad: CareerLaunchpadData | undefined =
        currentLevel === 5 && studyDestination
          ? {
              higherEdPlan,
              studyDestination,
              dreamIndiaUniversity: needsIndiaTarget ? dreamIndiaUniversity.trim() || null : null,
              dreamAbroadCountry: needsAbroadTarget ? dreamAbroadCountry.trim() || null : null,
              dreamAbroadUniversity: needsAbroadTarget ? dreamAbroadUniversity.trim() || null : null,
            }
          : undefined;

      await apiFetch<{ currentLevel: number }>(`/api/game/level/${currentLevel}`, {
        method: 'POST',
        body: JSON.stringify({
          responses: payload,
          ...(careerLaunchpad ? { careerLaunchpad } : {}),
        }),
      });

      if (currentLevel === 5) {
        await apiFetch('/api/game/complete', { method: 'POST' });
        navigate('/profile');
        return;
      }

      const nextLvl = currentLevel + 1;
      setCurrentLevel(nextLvl);
      if (nextLvl === 4) {
        await loadArenaQuestion();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save level.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-6 sm:py-10">
      {/* Arena HUD Header */}
      <div className="fv-card mb-6 rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono-tech inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.16em] text-[#c084fc]">
            <Zap className="h-3.5 w-3.5 text-[#32d2ff]" aria-hidden="true" />
            STAGE 0{levelInfo.level}/05 · {levelInfo.tag}
          </span>
          <span className="font-mono-tech rounded-full border border-[#32d2ff]/35 bg-[#32d2ff]/10 px-2.5 py-0.5 font-bold text-[#32d2ff]">
            +{levelInfo.maxPoints} PTS
          </span>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {LEVEL_META.map((m) => (
            <div
              key={m.level}
              className={`h-2 rounded-full transition-all duration-300 ${
                m.level < currentLevel
                  ? 'bg-[#2ee59d]'
                  : m.level === currentLevel
                    ? 'bg-gradient-to-r from-[#9353ff] to-[#32d2ff]'
                    : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        <h1 className="font-display mt-3.5 text-2xl font-bold text-white sm:text-3xl">
          {levelInfo.title}
        </h1>
        <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">{levelInfo.subtitle}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {currentLevel === 4 && arenaQuestion?.question ? (
          <motion.div
            key={arenaQuestion.question.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.25 }}
            className="fv-card rounded-3xl p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="font-mono-tech text-xs font-semibold text-[#c084fc]">
                  QUESTION {arenaQuestion.index} OF {arenaQuestion.total}
                </div>
                <div className="mt-0.5 text-xs text-[#aba3c6]">
                  {arenaQuestion.question.scenarioContext}
                </div>
              </div>
              <CountdownRing
                seconds={secondsLeft}
                total={arenaQuestion.question.timeLimitSeconds ?? 25}
              />
            </div>

            <h2 className="font-display mt-5 text-lg font-bold text-white sm:text-xl">
              {arenaQuestion.question.prompt}
            </h2>

            {arenaFeedback ? (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 rounded-2xl border border-[#32d2ff]/45 bg-[#32d2ff]/15 p-5 text-center font-mono-tech text-sm font-bold text-[#32d2ff]"
              >
                {arenaFeedback}
              </motion.div>
            ) : (
              <div className="mt-5 space-y-2.5">
                {arenaQuestion.question.options.map((opt, idx) => (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={submitting}
                    onClick={() => handleArenaAnswer(opt.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.035] px-4 py-4 text-left text-sm font-medium text-white transition hover:border-[#32d2ff] hover:bg-[#9353ff]/20 disabled:opacity-50"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono-tech flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-xs font-bold text-[#c084fc]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt.label}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`level-${currentLevel}`}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28 }}
            className="space-y-5"
          >
            {levelQuestions.map((q) => (
              <div key={q.id} className="fv-card rounded-3xl p-4 sm:p-6">
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  {q.prompt}
                </h2>
                {q.scenarioContext && (
                  <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">{q.scenarioContext}</p>
                )}

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
                  {q.options.map((opt) => {
                    const selected = selections[q.id] === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          setSelections((prev) => ({
                            ...prev,
                            [q.id]: opt.id,
                          }))
                        }
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition sm:p-4 ${
                          selected
                            ? 'border-[#32d2ff] bg-[#9353ff]/22 shadow-[0_0_24px_-8px_rgba(50,210,255,0.75)]'
                            : 'border-white/10 bg-white/[0.03] hover:border-[#c084fc]/50 hover:bg-white/[0.06]'
                        }`}
                      >
                        {q.type === 'avatar' && q.orderIndex === 1 && (
                          <AvatarGlyph
                            id={opt.id}
                            size={64}
                            alt={`${opt.label} 3D cyber avatar`}
                          />
                        )}
                        {q.type === 'world' && q.orderIndex === 1 && (
                          <WorldIllustration id={opt.id} />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white sm:text-base">
                              {opt.label}
                            </span>
                            {selected && (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-[#32d2ff]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          {opt.tag && (
                            <div className="mt-0.5 font-mono-tech text-[10px] font-semibold tracking-wider text-[#c084fc]">
                              {opt.tag}
                            </div>
                          )}
                          {opt.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#aba3c6]">
                              {opt.description}
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {currentLevel === 5 && q.orderIndex === 2 && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <label htmlFor="mission-note" className="block text-xs font-medium text-white/85">
                      Your 2030 Mission Statement (Optional 1-sentence commitment)
                    </label>
                    <textarea
                      id="mission-note"
                      rows={2}
                      maxLength={280}
                      value={missionStatement}
                      onChange={(e) => setMissionStatement(e.target.value)}
                      placeholder="By 2030, I want to design..."
                      className="fv-input mt-1.5 text-sm"
                    />
                  </div>
                )}
              </div>
            ))}

            {currentLevel === 5 && (
              <div className="fv-card rounded-3xl p-4 sm:p-6">
                <div className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#00e5ff]">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  2030 CAREER LAUNCHPAD · PERSONALIZE YOUR PROFILE
                </div>
                <h2 className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                  Plot Your Post-Graduation Arena Path
                </h2>
                <p className="mt-1 text-xs text-[#aba3c6] sm:text-sm">
                  Your next-step goal calibrates the custom tracks on your verified Future Profile.
                </p>

                {/* Step 1: Post-UG Plan */}
                <div className="mt-4">
                  <div className="text-xs font-semibold text-white/90">
                    1. After graduation, what is your primary 2027–2030 path?
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {HIGHER_ED_PLANS.map((plan) => {
                      const active = higherEdPlan === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setHigherEdPlan(plan.id)}
                          className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                            active
                              ? 'border-[#32d2ff] bg-[#32d2ff]/15 text-white shadow-[0_0_18px_-6px_rgba(50,210,255,0.6)]'
                              : 'border-white/10 bg-white/[0.03] text-white/80 hover:border-white/25'
                          }`}
                        >
                          <span className="font-mono-tech text-[9px] font-bold uppercase tracking-wider text-[#c084fc]">
                            {plan.tag}
                          </span>
                          <span className="mt-0.5 text-xs font-semibold sm:text-sm">
                            {plan.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: India vs Abroad */}
                <div className="mt-5 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white/90">
                    <Compass className="h-3.5 w-3.5 text-[#00e5ff]" aria-hidden="true" />
                    2. Where do you want to pursue your next milestone?
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {DESTINATION_OPTIONS.map((dest) => {
                      const active = studyDestination === dest.id;
                      return (
                        <button
                          key={dest.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setStudyDestination(dest.id)}
                          className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-[#32d2ff] bg-[#9353ff]/20 text-white shadow-[0_0_20px_-6px_rgba(50,210,255,0.6)]'
                              : 'border-white/10 bg-white/[0.03] text-white/80 hover:border-white/25'
                          }`}
                        >
                          <span className="text-sm font-bold text-white">{dest.label}</span>
                          <span className="mt-0.5 text-[11px] text-[#aba3c6]">{dest.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3A: Conditional Dream India University */}
                {needsIndiaTarget && (
                  <div className="mt-5 rounded-2xl border border-[#00e5ff]/25 bg-[#00e5ff]/[0.05] p-4">
                    <label
                      htmlFor="dream-india-univ"
                      className="block text-xs font-semibold text-white/90"
                    >
                      3. Dream Indian College / University (tap a quick-pick or type yours)
                    </label>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {INDIA_DREAM_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDreamIndiaUniversity(preset)}
                          className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                            dreamIndiaUniversity === preset
                              ? 'border-[#32d2ff] bg-[#32d2ff]/20 text-white'
                              : 'border-white/15 bg-white/[0.04] text-white/75 hover:text-white'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      id="dream-india-univ"
                      type="text"
                      maxLength={180}
                      value={dreamIndiaUniversity}
                      onChange={(e) => setDreamIndiaUniversity(e.target.value)}
                      placeholder="e.g. IIM Bangalore, IIT Delhi, SRCC, Ashoka, ISB..."
                      className="fv-input mt-2.5 text-sm"
                    />
                  </div>
                )}

                {/* Step 3B: Conditional Dream Abroad Country + University */}
                {needsAbroadTarget && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-[#c084fc]/25 bg-[#9353ff]/[0.07] p-4">
                    <div>
                      <label
                        htmlFor="dream-abroad-country"
                        className="flex items-center gap-1.5 text-xs font-semibold text-white/90"
                      >
                        <Globe2 className="h-3.5 w-3.5 text-[#c084fc]" aria-hidden="true" />
                        {studyDestination === 'both' ? '4.' : '3.'} Target Country Abroad
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ABROAD_COUNTRY_PRESETS.map((country) => (
                          <button
                            key={country}
                            type="button"
                            onClick={() => setDreamAbroadCountry(country)}
                            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                              dreamAbroadCountry === country
                                ? 'border-[#c084fc] bg-[#c084fc]/20 text-white'
                                : 'border-white/15 bg-white/[0.04] text-white/75 hover:text-white'
                            }`}
                          >
                            {country}
                          </button>
                        ))}
                      </div>
                      <input
                        id="dream-abroad-country"
                        type="text"
                        maxLength={100}
                        value={dreamAbroadCountry}
                        onChange={(e) => setDreamAbroadCountry(e.target.value)}
                        placeholder="Or enter target country (e.g. Ireland, Netherlands, Japan)..."
                        className="fv-input mt-2 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="dream-abroad-univ"
                        className="block text-xs font-semibold text-white/90"
                      >
                        Dream International University
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ABROAD_UNIV_PRESETS.map((univ) => (
                          <button
                            key={univ}
                            type="button"
                            onClick={() => setDreamAbroadUniversity(univ)}
                            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                              dreamAbroadUniversity === univ
                                ? 'border-[#c084fc] bg-[#c084fc]/20 text-white'
                                : 'border-white/15 bg-white/[0.04] text-white/75 hover:text-white'
                            }`}
                          >
                            {univ}
                          </button>
                        ))}
                      </div>
                      <input
                        id="dream-abroad-univ"
                        type="text"
                        maxLength={180}
                        value={dreamAbroadUniversity}
                        onChange={(e) => setDreamAbroadUniversity(e.target.value)}
                        placeholder="e.g. Stanford University, London Business School, TU Munich..."
                        className="fv-input mt-2 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sticky thumb-friendly mobile action bar */}
            <div
              className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#090514]/92 px-4 py-3 backdrop-blur-xl sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none"
              style={{
                paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
              }}
            >
              <div className="mx-auto flex max-w-3xl justify-end">
                <button
                  type="button"
                  disabled={!allLevelAnswered || submitting}
                  onClick={submitBatchLevel}
                  className="fv-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                >
                  {submitting ? (
                    'Scoring on server...'
                  ) : currentLevel === 5 ? (
                    <>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      Submit Mission &amp; Reveal Score
                    </>
                  ) : (
                    <>
                      Lock Level {currentLevel} &amp; Continue
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
