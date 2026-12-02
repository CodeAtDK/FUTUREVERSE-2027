import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, GraduationCap, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { LEVEL_META, type FutureProfileData, type InterestScope, type ScoreSummary } from '@shared/types';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface PartnerItem {
  id: string;
  name: string;
  regionScope: string;
  intendedContactMethod: string;
  privacySummary: string;
}

interface DashboardPayload {
  player: {
    playerCode: string;
    fullName: string;
    nickname: string;
    collegeName: string;
  };
  score: ScoreSummary | null;
  individualRank: number | null;
  profile: FutureProfileData | null;
  latestConsent: {
    interestScope: string;
    consentGiven: boolean;
    consentedAt: string;
    withdrawnAt: string | null;
  } | null;
}

const FIELD_OPTIONS = [
  { id: 'fullName', label: 'Full Name' },
  { id: 'email', label: 'Email Address' },
  { id: 'phone', label: 'Mobile Number' },
  { id: 'college', label: 'College & Degree' },
  { id: 'totalScore', label: 'Final Score' },
  { id: 'futureProfile', label: 'Future Profile Archetype' },
] as const;

export function ProfilePage() {
  const { player, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [scope, setScope] = useState<InterestScope>('none');
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [selectedPartners, setSelectedPartners] = useState<string[]>([]);
  const [permittedFields, setPermittedFields] = useState<string[]>([
    'fullName',
    'email',
    'college',
    'futureProfile',
  ]);
  const [explicitChecked, setExplicitChecked] = useState(false);
  const [consentMsg, setConsentMsg] = useState('');
  const [consentErr, setConsentErr] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const res = await apiFetch<DashboardPayload>('/api/student/dashboard');
    setData(res);
  }, []);

  useEffect(() => {
    if (!authLoading && !player) {
      navigate('/login');
      return;
    }
    if (player) {
      loadData();
    }
  }, [authLoading, player, navigate, loadData]);

  useEffect(() => {
    if (scope === 'none') {
      setPartners([]);
      setSelectedPartners([]);
      setExplicitChecked(false);
      return;
    }
    apiFetch<{ partners: PartnerItem[] }>(`/api/student/consent/partners?scope=${scope}`)
      .then((res) => {
        setPartners(res.partners);
        setSelectedPartners(res.partners.map((p) => p.id));
      })
      .catch(() => setPartners([]));
  }, [scope]);

  if (authLoading || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#a39cb8]">
        Loading your Future Profile...
      </div>
    );
  }

  if (!data.score || !data.profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="fv-card rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-white">
            Your Future Profile is locked
          </h1>
          <p className="mt-2 text-sm text-[#a39cb8]">
            Complete all five levels in the Arena to unlock your score, archetype profile, and
            digital certificate.
          </p>
          <Link
            to="/play"
            className="fv-cta mt-6 inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold text-white"
          >
            Enter the Arena
          </Link>
        </div>
      </div>
    );
  }

  const levelScores = [
    data.score.level1Score,
    data.score.level2Score,
    data.score.level3Score,
    data.score.level4Score,
    data.score.level5Score,
  ];

  const handleSaveConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsentErr('');
    setConsentMsg('');
    setSaving(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/student/consent', {
        method: 'POST',
        body: JSON.stringify({
          interestScope: scope,
          partnerIds: scope === 'none' ? [] : selectedPartners,
          permittedFields: scope === 'none' ? [] : permittedFields,
          explicitPermission: scope === 'none' ? false : explicitChecked,
        }),
      });
      setConsentMsg(res.message);
      await loadData();
    } catch (err) {
      setConsentErr(err instanceof ApiError ? err.message : 'Could not save preference.');
    } finally {
      setSaving(false);
    }
  };

  const handleWithdraw = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/student/consent/withdraw', {
        method: 'POST',
      });
      setConsentMsg(res.message);
      setScope('none');
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      {/* Final Score + Archetype Hero */}
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c084fc]/35 bg-[#9159f3]/15 px-3 py-1 font-mono-tech text-xs font-semibold text-[#c084fc]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              FUTURE PROFILE · {data.profile.archetypeCode}
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
              {data.profile.archetypeTitle}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a39cb8]">
              {data.profile.summary}
            </p>
          </div>

          <div className="shrink-0 rounded-3xl border border-[#3dc8ff]/35 bg-[#0c0818] px-6 py-5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3dc8ff]">
              FINAL SCORE
            </div>
            <div className="font-mono-tech mt-1 text-4xl font-bold text-white">
              {data.score.totalScore}
              <span className="text-lg text-white/45">/100</span>
            </div>
            <div className="mt-1 font-mono-tech text-xs text-[#c084fc]">
              National Rank: {data.individualRank ? `#${data.individualRank}` : '-'}
            </div>
          </div>
        </div>

        {/* 5-Level Score Breakdown */}
        <div className="mt-6 grid gap-3 sm:grid-cols-5">
          {LEVEL_META.map((lvl, idx) => (
            <div
              key={lvl.level}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
            >
              <div className="font-mono-tech text-[10px] font-semibold text-[#a39cb8]">
                L0{lvl.level} {lvl.tag}
              </div>
              <div className="font-mono-tech mt-1 text-lg font-bold text-white">
                {levelScores[idx]}
                <span className="text-xs text-white/45">/{lvl.maxPoints}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Trait Radar Bars + Tracks */}
        <div className="mt-6 grid gap-6 border-t border-white/10 pt-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/80">
              Capability Signal
            </h2>
            {Object.entries(data.profile.traits).map(([trait, val]) => (
              <div key={trait}>
                <div className="flex justify-between text-xs capitalize">
                  <span className="text-white/85">{trait}</span>
                  <span className="font-mono-tech text-[#3dc8ff]">{val}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9159f3] to-[#3dc8ff]"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/80">
              Recommended 2030 Pathways
            </h2>
            <ul className="mt-3 space-y-2">
              {data.profile.recommendedTracks.map((track) => (
                <li
                  key={track}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white/90"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3dc8ff]" aria-hidden="true" />
                  {track}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/certificate"
                className="fv-cta inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                View Digital Certificate
              </Link>
              <Link
                to="/leaderboard/individual"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
              >
                <Trophy className="h-4 w-4 text-[#c084fc]" aria-hidden="true" />
                Live Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Consent-First Education Opportunity Matching */}
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#3dc8ff]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Optional Education Opportunity Matching
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Does NOT affect rank or prizes
          </span>
        </div>

        <h2 className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
          Want curated university &amp; scholarship pathways?
        </h2>
        <p className="mt-1.5 text-sm text-[#a39cb8]">
          Off by default. Choose whether you want to explore Indian universities, international
          universities, both, or no follow-up at all.
        </p>

        {data.latestConsent?.consentGiven && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 sm:flex-row sm:items-center">
            <div className="text-sm text-emerald-100">
              Active opt-in recorded on{' '}
              <span className="font-mono-tech">
                {new Date(data.latestConsent.consentedAt).toLocaleString()}
              </span>{' '}
              ({data.latestConsent.interestScope}).
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={handleWithdraw}
              className="rounded-full border border-red-400/50 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
            >
              Withdraw Permission
            </button>
          </div>
        )}

        {consentMsg && (
          <div className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {consentMsg}
          </div>
        )}
        {consentErr && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {consentErr}
          </div>
        )}

        <form onSubmit={handleSaveConsent} className="mt-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { id: 'india', title: 'Indian universities', sub: 'Programmes inside India' },
                { id: 'international', title: 'International universities', sub: 'Study-abroad pathways' },
                { id: 'both', title: 'Both', sub: 'India + International' },
                { id: 'none', title: 'No follow-up', sub: 'Share nothing' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  scope === opt.id
                    ? 'border-[#3dc8ff] bg-[#9159f3]/20'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/25'
                }`}
              >
                <div className="text-sm font-semibold text-white">{opt.title}</div>
                <div className="mt-1 text-xs text-[#a39cb8]">{opt.sub}</div>
              </button>
            ))}
          </div>

          {scope !== 'none' && (
            <div className="space-y-5 rounded-2xl border border-[#9159f3]/30 bg-black/25 p-5">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  1. Disclosed Receiving Partner(s) &amp; Intended Contact Method
                </h3>
                <p className="mt-1 text-xs text-[#a39cb8]">
                  Review who would receive your data and exactly how they will contact you:
                </p>
                <div className="mt-3 space-y-2.5">
                  {partners.map((p) => {
                    const checked = selectedPartners.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedPartners((prev) =>
                              e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                            )
                          }
                          className="mt-1 h-4 w-4 accent-[#9159f3]"
                        />
                        <div className="text-xs">
                          <div className="text-sm font-semibold text-white">{p.name}</div>
                          <div className="mt-1 text-[#3dc8ff]">
                            Contact method: {p.intendedContactMethod}
                          </div>
                          <div className="mt-1 text-[#a39cb8]">{p.privacySummary}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">
                  2. Permitted Data Fields
                </h3>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  {FIELD_OPTIONS.map((f) => (
                    <label
                      key={f.id}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2 text-xs text-white/90"
                    >
                      <input
                        type="checkbox"
                        checked={permittedFields.includes(f.id)}
                        onChange={(e) =>
                          setPermittedFields((prev) =>
                            e.target.checked ? [...prev, f.id] : prev.filter((x) => x !== f.id)
                          )
                        }
                        className="h-4 w-4 accent-[#9159f3]"
                      />
                      {f.label}
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#3dc8ff]/30 bg-[#3dc8ff]/10 p-3.5 text-xs text-white/90">
                <input
                  type="checkbox"
                  checked={explicitChecked}
                  onChange={(e) => setExplicitChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#3dc8ff]"
                />
                <span>
                  I give explicit permission for EduxMedia to record this consent with timestamp
                  and share only the ticked fields above with the selected partner(s) via their
                  stated contact method.
                </span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || (scope !== 'none' && !explicitChecked)}
            className="fv-cta rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-45"
          >
            {saving
              ? 'Saving...'
              : scope === 'none'
                ? 'Confirm No Follow-up'
                : 'Confirm & Record Consent'}
          </button>
        </form>
      </div>
    </div>
  );
}
