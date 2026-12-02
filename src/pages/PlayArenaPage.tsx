import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { LEVEL_META, type ClientQuestion } from '@shared/types';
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

export function PlayArenaPage() {
  const { player, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [sessionData, setSessionData] = useState<SessionResponse | null>(null);
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [missionStatement, setMissionStatement] = useState('');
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

  // Countdown timer for Level 4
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
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#a39cb8]">
        Entering the Futureverse Arena...
      </div>
    );
  }

  const levelInfo = LEVEL_META.find((m) => m.level === currentLevel) ?? LEVEL_META[0];
  const levelQuestions = sessionData.questions.filter((q) => q.level === currentLevel);
  const allLevelAnswered = levelQuestions.every((q) => Boolean(selections[q.id]));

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

      await apiFetch<{ currentLevel: number }>(`/api/game/level/${currentLevel}`, {
        method: 'POST',
        body: JSON.stringify({ responses: payload }),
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
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono-tech font-semibold uppercase tracking-[0.18em] text-[#c084fc]">
            LEVEL 0{levelInfo.level} OF 05 · {levelInfo.tag}
          </span>
          <span className="font-mono-tech font-semibold text-[#3dc8ff]">
            {levelInfo.maxPoints} PTS MAX
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-5 gap-2">
          {LEVEL_META.map((m) => (
            <div
              key={m.level}
              className={`h-2 rounded-full transition-all ${
                m.level < currentLevel
                  ? 'bg-[#3dc8ff]'
                  : m.level === currentLevel
                    ? 'bg-gradient-to-r from-[#9159f3] to-[#3dc8ff]'
                    : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        <h1 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
          {levelInfo.title}
        </h1>
        <p className="mt-1 text-sm text-[#a39cb8]">{levelInfo.subtitle}</p>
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

      {/* Level 4 Timed Knowledge Arena */}
      {currentLevel === 4 && arenaQuestion?.question ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={arenaQuestion.question.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fv-card rounded-3xl p-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="font-mono-tech text-xs font-semibold text-[#c084fc]">
                  QUESTION {arenaQuestion.index} OF {arenaQuestion.total}
                </div>
                <div className="mt-0.5 text-xs text-[#a39cb8]">
                  {arenaQuestion.question.scenarioContext}
                </div>
              </div>
              <div
                className={`font-mono-tech inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold ${
                  secondsLeft <= 6
                    ? 'border-red-400/60 bg-red-500/15 text-red-300'
                    : 'border-[#3dc8ff]/40 bg-[#3dc8ff]/10 text-[#3dc8ff]'
                }`}
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                {secondsLeft}s
              </div>
            </div>

            <h2 className="font-display mt-5 text-xl font-bold text-white">
              {arenaQuestion.question.prompt}
            </h2>

            {arenaFeedback ? (
              <div className="mt-6 rounded-2xl border border-[#3dc8ff]/40 bg-[#3dc8ff]/10 p-5 text-center font-mono-tech text-sm font-semibold text-[#3dc8ff]">
                {arenaFeedback}
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {arenaQuestion.question.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleArenaAnswer(opt.id)}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-4 text-left text-sm font-medium text-white transition hover:border-[#c084fc] hover:bg-[#9159f3]/15 disabled:opacity-50"
                  >
                    <span>{opt.label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      ) : (
        /* Levels 1, 2, 3, 5 */
        <div className="space-y-6">
          {levelQuestions.map((q) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="fv-card rounded-3xl p-5 sm:p-6"
            >
              <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                {q.prompt}
              </h2>
              {q.scenarioContext && (
                <p className="mt-1.5 text-sm text-[#a39cb8]">{q.scenarioContext}</p>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const selected = selections[q.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setSelections((prev) => ({
                          ...prev,
                          [q.id]: opt.id,
                        }))
                      }
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-[#3dc8ff] bg-[#9159f3]/20 shadow-[0_0_24px_-8px_rgba(61,200,255,0.7)]'
                          : 'border-white/10 bg-white/[0.025] hover:border-[#c084fc]/50 hover:bg-white/[0.05]'
                      }`}
                    >
                      {q.type === 'avatar' && q.orderIndex === 1 && (
                        <AvatarGlyph id={opt.id} size={42} />
                      )}
                      {q.type === 'world' && q.orderIndex === 1 && (
                        <WorldIllustration id={opt.id} />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{opt.label}</span>
                          {selected && (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-[#3dc8ff]"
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
                          <p className="mt-1.5 text-xs leading-relaxed text-[#a39cb8]">
                            {opt.description}
                          </p>
                        )}
                      </div>
                    </button>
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
            </motion.div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allLevelAnswered || submitting}
              onClick={submitBatchLevel}
              className="fv-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            >
              {submitting ? (
                'Calculating on server...'
              ) : currentLevel === 5 ? (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Submit Final Mission &amp; Reveal Score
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
      )}
    </div>
  );
}
