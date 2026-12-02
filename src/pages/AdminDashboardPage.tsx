import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, Plus, Shield } from 'lucide-react';
import type { AdminRole } from '@shared/types';
import { apiFetch, ApiError } from '@/lib/api';

interface AdminSession {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

type AdminTab =
  | 'analytics'
  | 'rankings'
  | 'colleges'
  | 'questions'
  | 'prizes'
  | 'leads'
  | 'partners'
  | 'users';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [analytics, setAnalytics] = useState<any>(null);
  const [rankings, setRankings] = useState<any>(null);
  const [colleges, setColleges] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [prizes, setPrizes] = useState<any[]>([]);
  const [leadsData, setLeadsData] = useState<{ leads: any[]; consentAudit: any[] } | null>(null);
  const [partners, setPartners] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [statusBanner, setStatusBanner] = useState('');

  // Quick add question form (Level 4)
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQCorrect, setNewQCorrect] = useState('');
  const [newQWrong1, setNewQWrong1] = useState('');
  const [newQWrong2, setNewQWrong2] = useState('');
  const [newQWrong3, setNewQWrong3] = useState('');

  // Quick add partner form
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerScope, setNewPartnerScope] = useState<'india' | 'international' | 'both'>('india');
  const [newPartnerContact, setNewPartnerContact] = useState('');

  // Quick add admin user form
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('competition_manager');

  const loadRoleData = useCallback(async (role: AdminRole) => {
    const an = await apiFetch('/api/admin/analytics');
    setAnalytics(an);

    if (role === 'super_admin' || role === 'competition_manager') {
      const [rk, cl, qs, pz] = await Promise.all([
        apiFetch('/api/admin/rankings'),
        apiFetch<{ colleges: any[] }>('/api/admin/colleges'),
        apiFetch<{ questions: any[] }>('/api/admin/questions'),
        apiFetch<{ prizes: any[] }>('/api/admin/prizes'),
      ]);
      setRankings(rk);
      setColleges(cl.colleges);
      setQuestions(qs.questions);
      setPrizes(pz.prizes);
    }

    if (role === 'super_admin' || role === 'lead_manager') {
      const [ld, pr] = await Promise.all([
        apiFetch<{ leads: any[]; consentAudit: any[] }>('/api/admin/leads'),
        apiFetch<{ partners: any[] }>('/api/admin/partners'),
      ]);
      setLeadsData(ld);
      setPartners(pr.partners);
    }

    if (role === 'super_admin') {
      const us = await apiFetch<{ users: any[] }>('/api/admin/users');
      setAdminUsers(us.users);
    }
  }, []);

  useEffect(() => {
    apiFetch<{ admin: AdminSession }>('/api/admin/me', {}, 0)
      .then(async (res) => {
        setAdmin(res.admin);
        await loadRoleData(res.admin.role);
      })
      .catch(() => navigate('/admin/login'));
  }, [navigate, loadRoleData]);

  if (!admin) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#a39cb8]">
        Loading Admin Console...
      </div>
    );
  }

  const canComp = admin.role === 'super_admin' || admin.role === 'competition_manager';
  const canLead = admin.role === 'super_admin' || admin.role === 'lead_manager';
  const isSuper = admin.role === 'super_admin';

  const tabs: Array<{ id: AdminTab; label: string; show: boolean }> = [
    { id: 'analytics', label: 'Analytics & Preferences', show: true },
    { id: 'rankings', label: 'Rankings & Winners', show: canComp },
    { id: 'colleges', label: 'Colleges', show: canComp },
    { id: 'questions', label: 'Questions', show: canComp },
    { id: 'prizes', label: 'Prizes', show: canComp },
    { id: 'leads', label: 'Consented Leads & Audit', show: canLead },
    { id: 'partners', label: 'Partners', show: canLead },
    { id: 'users', label: 'Admin Users', show: isSuper },
  ];

  const handleLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' });
    navigate('/admin/login');
  };

  const verifyWinner = async (playerId: string, status: 'verified' | 'disqualified' | 'pending') => {
    await apiFetch(`/api/admin/winners/${playerId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ verificationStatus: status }),
    });
    setStatusBanner(`Updated player verification to ${status}.`);
    await loadRoleData(admin.role);
  };

  const toggleQuestionActive = async (qId: string, currentActive: boolean) => {
    await apiFetch(`/api/admin/questions/${qId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !currentActive }),
    });
    await loadRoleData(admin.role);
  };

  const addArenaQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/questions', {
      method: 'POST',
      body: JSON.stringify({
        level: 4,
        type: 'mcq_timed',
        prompt: newQPrompt,
        scenarioContext: 'Knowledge Arena · Added by Admin',
        timeLimitSeconds: 25,
        orderIndex: questions.length + 1,
        isActive: true,
        options: [
          { id: 'a', label: newQCorrect, points: 5, isCorrect: true },
          { id: 'b', label: newQWrong1, points: 0, isCorrect: false },
          { id: 'c', label: newQWrong2, points: 0, isCorrect: false },
          { id: 'd', label: newQWrong3, points: 0, isCorrect: false },
        ],
      }),
    });
    setNewQPrompt('');
    setNewQCorrect('');
    setNewQWrong1('');
    setNewQWrong2('');
    setNewQWrong3('');
    setStatusBanner('Added new timed Level 4 question.');
    await loadRoleData(admin.role);
  };

  const updatePrizeStatus = async (prizeId: string, verificationStatus: string) => {
    await apiFetch(`/api/admin/prizes/${prizeId}`, {
      method: 'PATCH',
      body: JSON.stringify({ verificationStatus }),
    });
    setStatusBanner('Prize status updated.');
    await loadRoleData(admin.role);
  };

  const updateReferralStatus = async (referralId: string, status: string) => {
    await apiFetch(`/api/admin/referrals/${referralId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setStatusBanner('Referral status updated.');
    await loadRoleData(admin.role);
  };

  const addPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/partners', {
      method: 'POST',
      body: JSON.stringify({
        name: newPartnerName,
        regionScope: newPartnerScope,
        intendedContactMethod: newPartnerContact,
        privacySummary: 'Receives only student-permitted fields after explicit opt-in.',
      }),
    });
    setNewPartnerName('');
    setNewPartnerContact('');
    setStatusBanner('Education partner added.');
    await loadRoleData(admin.role);
  };

  const addAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          name: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
          role: newAdminRole,
        }),
      });
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      setStatusBanner('Admin user created.');
      await loadRoleData(admin.role);
    } catch (err) {
      setStatusBanner(err instanceof ApiError ? err.message : 'Failed to add user');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="fv-card flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#3dc8ff]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            ROLE: {admin.role.replace('_', ' ').toUpperCase()}
          </div>
          <h1 className="font-display mt-1.5 text-2xl font-bold text-white">
            EduxMedia Operations Console
          </h1>
          <p className="text-xs text-[#a39cb8]">
            Signed in as {admin.name} ({admin.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canComp && (
            <a
              href="/api/admin/reports/individual_rankings"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <Download className="h-3.5 w-3.5 text-[#3dc8ff]" aria-hidden="true" />
              Rankings CSV
            </a>
          )}
          {canComp && (
            <a
              href="/api/admin/reports/college_rankings"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <Download className="h-3.5 w-3.5 text-[#c084fc]" aria-hidden="true" />
              Colleges CSV
            </a>
          )}
          {canLead && (
            <a
              href="/api/admin/reports/consented_leads"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Consented Leads CSV
            </a>
          )}
          {admin.role === 'super_admin' && (
            <a
              href="/api/admin/reports/career_insights"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              <Download className="h-3.5 w-3.5 text-[#3dc8ff]" aria-hidden="true" />
              Career Insights CSV
            </a>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="mt-4 rounded-2xl border border-[#3dc8ff]/35 bg-[#3dc8ff]/10 px-4 py-3 text-sm text-[#3dc8ff]">
          {statusBanner}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'fv-cta text-white'
                  : 'border border-white/15 bg-white/[0.03] text-white/75 hover:bg-white/[0.08]'
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Registered Students', val: analytics.overview.totalPlayers },
                { label: 'Completed Games', val: analytics.overview.completedSessions },
                { label: 'Completion Rate', val: `${analytics.overview.completionRate}%` },
                { label: 'Colleges Registered', val: analytics.overview.totalColleges },
              ].map((stat) => (
                <div key={stat.label} className="fv-card rounded-2xl p-5">
                  <div className="font-mono-tech text-2xl font-bold text-white">{stat.val}</div>
                  <div className="mt-1 text-xs text-[#a39cb8]">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="fv-card rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-white">Level Completion Funnel</h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  {Object.entries(analytics.levelFunnel).map(([k, v]) => (
                    <div key={k} className="flex justify-between rounded-xl bg-white/[0.03] px-4 py-2.5">
                      <span className="capitalize text-[#a39cb8]">{k}</span>
                      <span className="font-mono-tech font-bold text-white">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="fv-card rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  Student Education Preferences
                </h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  {[
                    ['Indian Universities', analytics.preferenceStats.india],
                    ['International Universities', analytics.preferenceStats.international],
                    ['Both (India + International)', analytics.preferenceStats.both],
                    ['No Follow-up', analytics.preferenceStats.none],
                    ['Explicit Opt-In Consents', analytics.preferenceStats.explicitConsents],
                  ].map(([lbl, val]) => (
                    <div
                      key={String(lbl)}
                      className="flex justify-between rounded-xl bg-white/[0.03] px-4 py-2.5"
                    >
                      <span className="text-[#a39cb8]">{lbl}</span>
                      <span className="font-mono-tech font-bold text-[#3dc8ff]">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {analytics.launchpadStats && (
              <div className="fv-card rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  In-Game 2030 Career Launchpad Signals ({analytics.launchpadStats.totalCaptured} captured)
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  {[
                    ['India Target', analytics.launchpadStats.india],
                    ['Abroad Target', analytics.launchpadStats.abroad],
                    ['Open to Both', analytics.launchpadStats.both],
                    ['Undecided', analytics.launchpadStats.undecided],
                  ].map(([lbl, val]) => (
                    <div
                      key={String(lbl)}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                    >
                      <div className="font-mono-tech text-xl font-bold text-[#c084fc]">
                        {String(val)}
                      </div>
                      <div className="mt-0.5 text-xs text-[#a39cb8]">{lbl}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'rankings' && rankings && (
          <div className="fv-card overflow-hidden rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Individual Rankings &amp; Winner Verification
            </h2>
            <div tabIndex={0} role="region" aria-label="Admin rankings table" className="fv-table-region mt-4 max-h-[480px]">
              <table className="fv-table text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[#a39cb8]">
                    <th className="py-3 pr-4">Rank</th>
                    <th className="py-3 pr-4">Player</th>
                    <th className="py-3 pr-4">College</th>
                    <th className="py-3 pr-4">Score</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rankings.individual.map((r: any) => (
                    <tr key={r.playerId}>
                      <td className="font-mono-tech py-3 pr-4 text-[#3dc8ff]">#{r.rank}</td>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-white">{r.fullName}</div>
                        <div className="font-mono-tech text-[11px] text-[#a39cb8]">
                          {r.playerCode} · {r.email}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[#a39cb8]">{r.collegeName}</td>
                      <td className="font-mono-tech py-3 pr-4 font-bold text-[#c084fc]">
                        {r.totalScore}
                      </td>
                      <td className="py-3 pr-4 capitalize text-white">{r.verificationStatus}</td>
                      <td className="py-3">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => verifyWinner(r.playerId, 'verified')}
                            className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-200"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyWinner(r.playerId, 'disqualified')}
                            className="rounded-lg border border-red-400/40 bg-red-500/15 px-2.5 py-1 text-xs text-red-200"
                          >
                            Disqualify
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'colleges' && (
          <div className="fv-card rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white">College Analytics</h2>
            <div tabIndex={0} role="region" aria-label="College analytics table" className="fv-table-region mt-4 max-h-[480px]">
              <table className="fv-table text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[#a39cb8]">
                    <th className="py-3 pr-4">College</th>
                    <th className="py-3 pr-4">City / State</th>
                    <th className="py-3 pr-4">Registered</th>
                    <th className="py-3 pr-4">Completed</th>
                    <th className="py-3">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {colleges.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{c.name}</td>
                      <td className="py-3 pr-4 text-[#a39cb8]">
                        {c.city}, {c.state}
                      </td>
                      <td className="font-mono-tech py-3 pr-4 text-white">{c.registeredCount}</td>
                      <td className="font-mono-tech py-3 pr-4 text-[#3dc8ff]">
                        {c.completedCount}
                      </td>
                      <td className="py-3 text-xs">{c.isVerified ? 'Verified' : 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'questions' && (
          <div className="space-y-6">
            <form onSubmit={addArenaQuestion} className="fv-card rounded-3xl p-6">
              <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <Plus className="h-4 w-4 text-[#3dc8ff]" aria-hidden="true" />
                Add Level 4 Timed Knowledge Arena Question
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={newQPrompt}
                  onChange={(e) => setNewQPrompt(e.target.value)}
                  placeholder="Question prompt"
                  className="fv-input text-sm sm:col-span-2"
                />
                <input
                  required
                  value={newQCorrect}
                  onChange={(e) => setNewQCorrect(e.target.value)}
                  placeholder="Correct answer (5 pts)"
                  className="fv-input text-sm"
                />
                <input
                  required
                  value={newQWrong1}
                  onChange={(e) => setNewQWrong1(e.target.value)}
                  placeholder="Distractor option 2"
                  className="fv-input text-sm"
                />
                <input
                  required
                  value={newQWrong2}
                  onChange={(e) => setNewQWrong2(e.target.value)}
                  placeholder="Distractor option 3"
                  className="fv-input text-sm"
                />
                <input
                  required
                  value={newQWrong3}
                  onChange={(e) => setNewQWrong3(e.target.value)}
                  placeholder="Distractor option 4"
                  className="fv-input text-sm"
                />
              </div>
              <button
                type="submit"
                className="fv-cta mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              >
                Add Timed Question
              </button>
            </form>

            <div className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Question Bank ({questions.length} items)
              </h2>
              <div className="mt-4 space-y-3">
                {questions.map((q) => (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="font-mono-tech text-[11px] text-[#c084fc]">
                        L0{q.level} · {q.type}{' '}
                        {q.timeLimitSeconds ? `· ${q.timeLimitSeconds}s` : ''}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white">{q.prompt}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleQuestionActive(q.id, q.isActive)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                        q.isActive
                          ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                          : 'border border-white/15 bg-white/[0.05] text-white/60'
                      }`}
                    >
                      {q.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'prizes' && (
          <div className="fv-card rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white">Prize Management</h2>
            <div className="mt-4 space-y-3">
              {prizes.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="font-semibold text-white">{p.title}</div>
                    <div className="mt-1 text-xs text-[#a39cb8]">{p.rewardDescription}</div>
                  </div>
                  <select
                    aria-label={`Prize status for ${p.title}`}
                    value={p.verificationStatus}
                    onChange={(e) => updatePrizeStatus(p.id, e.target.value)}
                    className="fv-input w-auto text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="disbursed">Disbursed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'leads' && leadsData && (
          <div className="space-y-6">
            <div className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Consented Education Enquiries &amp; Referral Tracking
              </h2>
              <p className="mt-1 text-xs text-[#a39cb8]">
                Only students who gave explicit post-disclosure consent appear here. Non-permitted
                fields are masked.
              </p>

              <div tabIndex={0} role="region" aria-label="Consented leads table" className="fv-table-region mt-4 max-h-[420px]">
                <table className="fv-table text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[#a39cb8]">
                      <th className="py-3 pr-4">Student</th>
                      <th className="py-3 pr-4">Partner</th>
                      <th className="py-3 pr-4">Contact</th>
                      <th className="py-3 pr-4">Consented At</th>
                      <th className="py-3">Referral Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leadsData.leads.map((l) => (
                      <tr key={l.referralId}>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-white">{l.fullName}</div>
                          <div className="font-mono-tech text-[11px] text-[#a39cb8]">
                            {l.playerCode} · {l.collegeName}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-white/90">{l.partnerName}</td>
                        <td className="py-3 pr-4 text-xs text-[#a39cb8]">
                          <div>{l.email}</div>
                          <div>{l.phone}</div>
                        </td>
                        <td className="font-mono-tech py-3 pr-4 text-xs text-[#3dc8ff]">
                          {new Date(l.consentedAt).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <select
                            aria-label={`Referral status for ${l.playerCode}`}
                            value={l.referralStatus}
                            onChange={(e) => updateReferralStatus(l.referralId, e.target.value)}
                            className="fv-input w-auto text-xs"
                          >
                            <option value="pending">Pending</option>
                            <option value="sent">Sent</option>
                            <option value="contacted">Contacted</option>
                            <option value="enrolled">Enrolled</option>
                            <option value="withdrawn">Withdrawn</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">Consent Audit Log</h2>
              <div className="mt-3 space-y-2 text-xs">
                {leadsData.consentAudit.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5"
                  >
                    <span className="font-mono-tech text-white">{c.playerCode}</span>
                    <span className="text-[#c084fc]">Scope: {c.interestScope}</span>
                    <span className={c.consentGiven ? 'text-emerald-300' : 'text-[#a39cb8]'}>
                      {c.consentGiven ? 'Consent Given' : 'No Follow-up / Withdrawn'}
                    </span>
                    <span className="font-mono-tech text-[#a39cb8]">
                      {new Date(c.consentedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'partners' && (
          <div className="space-y-6">
            <form onSubmit={addPartner} className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">Add Education Partner</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <input
                  required
                  value={newPartnerName}
                  onChange={(e) => setNewPartnerName(e.target.value)}
                  placeholder="University / Partner Name"
                  className="fv-input text-sm"
                />
                <select
                  value={newPartnerScope}
                  onChange={(e) => setNewPartnerScope(e.target.value as any)}
                  className="fv-input text-sm"
                >
                  <option value="india">India</option>
                  <option value="international">International</option>
                  <option value="both">Both</option>
                </select>
                <input
                  required
                  value={newPartnerContact}
                  onChange={(e) => setNewPartnerContact(e.target.value)}
                  placeholder="Intended Contact Method"
                  className="fv-input text-sm"
                />
              </div>
              <button
                type="submit"
                className="fv-cta mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              >
                Add Partner
              </button>
            </form>

            <div className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">Active Partners</h2>
              <div className="mt-4 space-y-2.5">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-sm"
                  >
                    <div className="font-semibold text-white">{p.name}</div>
                    <div className="mt-1 text-xs text-[#3dc8ff]">
                      {p.regionScope.toUpperCase()} · {p.intendedContactMethod}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && isSuper && (
          <div className="space-y-6">
            <form onSubmit={addAdminUser} className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">Create Admin User</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Full Name"
                  className="fv-input text-sm"
                />
                <input
                  required
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Admin Email"
                  className="fv-input text-sm"
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Password (8+ chars)"
                  className="fv-input text-sm"
                />
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value as AdminRole)}
                  className="fv-input text-sm"
                >
                  <option value="competition_manager">Competition Manager</option>
                  <option value="lead_manager">Lead Manager</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button
                type="submit"
                className="fv-cta mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              >
                Create Admin Account
              </button>
            </form>

            <div className="fv-card rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-white">Admin Accounts</h2>
              <div className="mt-4 space-y-2">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-white">{u.name}</span>{' '}
                      <span className="text-xs text-[#a39cb8]">({u.email})</span>
                    </div>
                    <span className="font-mono-tech text-xs text-[#c084fc]">{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
