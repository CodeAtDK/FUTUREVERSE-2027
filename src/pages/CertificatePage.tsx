import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { CheckCircle2, Printer, ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FutureverseLogo } from '@/components/brand/FutureverseLogo';

interface CertificatePayload {
  playerCode: string;
  fullName: string;
  nickname: string;
  collegeName: string;
  totalScore: number;
  calculatedAt: string;
  archetypeTitle: string;
  archetypeCode: string;
  certificateCode: string;
  nationalRank: number | null;
  totalFinishers: number;
}

export function CertificatePage() {
  const { player, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [cert, setCert] = useState<CertificatePayload | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !player) {
      navigate('/login');
      return;
    }
    if (player) {
      apiFetch<{ certificate: CertificatePayload }>('/api/student/certificate')
        .then(async (res) => {
          setCert(res.certificate);
          const verifyUrl = `${window.location.origin}/verify/${res.certificate.certificateCode}`;
          const qr = await QRCode.toDataURL(verifyUrl, {
            width: 140,
            margin: 1,
            color: { dark: '#09070d', light: '#ffffff' },
          });
          setQrDataUrl(qr);
        })
        .catch(() => setError('Complete all five levels to unlock your official certificate.'));
    }
  }, [authLoading, player, navigate]);

  if (authLoading || (!cert && !error)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#a39cb8]">
        Generating your verified certificate...
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="fv-card rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-white">Certificate Locked</h1>
          <p className="mt-2 text-sm text-[#a39cb8]">{error}</p>
          <Link
            to="/play"
            className="fv-cta mt-6 inline-flex rounded-full px-6 py-3 text-sm font-semibold text-white"
          >
            Go to Arena
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Digital Certificate</h1>
          <p className="text-xs text-[#a39cb8]">
            Verified credential · ID: <span className="font-mono-tech">{cert.certificateCode}</span>
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="fv-cta inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
          <Link
            to={`/verify/${cert.certificateCode}`}
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
          >
            Public Verification Link
          </Link>
        </div>
      </div>

      {/* Certificate Sheet */}
      <div className="relative overflow-hidden rounded-[28px] border-2 border-[#9159f3]/55 bg-[#0b0716] p-6 shadow-2xl sm:p-10">
        <div className="fv-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-col justify-between gap-6 border border-white/10 p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <FutureverseLogo />
            <div className="text-right">
              <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#3dc8ff]">
                CERTIFICATE OF ACHIEVEMENT
              </div>
              <div className="font-mono-tech mt-1 text-xs text-white/60">
                Powered by EduxMedia
              </div>
            </div>
          </div>

          <div className="my-6 border-y border-white/10 py-8">
            <p className="text-xs uppercase tracking-[0.22em] text-[#c084fc]">
              THIS CERTIFIES THAT
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
              {cert.fullName}
            </h2>
            <p className="mt-2 text-base text-[#a39cb8]">
              of <span className="font-semibold text-white">{cert.collegeName}</span>
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80">
              successfully completed all five levels of the{' '}
              <strong className="text-white">FUTUREVERSE 2027</strong> National Inter-College
              Championship, earning the Future Profile archetype{' '}
              <strong className="text-[#3dc8ff]">{cert.archetypeTitle}</strong>.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-[#a39cb8]">
                  Final Score
                </div>
                <div className="font-mono-tech mt-1 text-xl font-bold text-white">
                  {cert.totalScore}/100
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-[#a39cb8]">
                  National Rank
                </div>
                <div className="font-mono-tech mt-1 text-xl font-bold text-[#c084fc]">
                  {cert.nationalRank ? `#${cert.nationalRank}` : '-'}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-[#a39cb8]">
                  Player ID
                </div>
                <div className="font-mono-tech mt-1 text-sm font-bold text-[#3dc8ff]">
                  {cert.playerCode}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-[#a39cb8]">
                  Issued On
                </div>
                <div className="font-mono-tech mt-1 text-xs font-semibold text-white">
                  {new Date(cert.calculatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#a39cb8]">
              <div className="font-semibold text-white">EduxMedia Championship Seal</div>
              <div className="font-mono-tech mt-1">
                Verify Code: {cert.certificateCode}
              </div>
            </div>

            {qrDataUrl && (
              <div className="flex items-center gap-3 rounded-2xl bg-white p-2">
                <img
                  src={qrDataUrl}
                  alt={`QR verification code for ${cert.certificateCode}`}
                  className="h-20 w-20"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function VerifyCertificatePage() {
  const { code } = useParams<{ code: string }>();
  const [result, setResult] = useState<{
    valid: boolean;
    certificate?: {
      certificateCode: string;
      fullName: string;
      nickname: string;
      playerCode: string;
      collegeName: string;
      totalScore: number;
      archetypeTitle: string;
      createdAt: string;
    };
  } | null>(null);

  useEffect(() => {
    if (!code) return;
    apiFetch<any>(`/api/verify/${encodeURIComponent(code)}`)
      .then(setResult)
      .catch(() => setResult({ valid: false }));
  }, [code]);

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        {!result ? (
          <p className="text-center text-sm text-[#a39cb8]">Verifying credential...</p>
        ) : result.valid && result.certificate ? (
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Authentic EduxMedia Credential
            </div>
            <h1 className="font-display mt-4 text-2xl font-bold text-white">
              {result.certificate.fullName}
            </h1>
            <p className="mt-1 text-sm text-[#a39cb8]">{result.certificate.collegeName}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <dt className="text-xs text-[#a39cb8]">Certificate ID</dt>
                <dd className="font-mono-tech mt-1 font-semibold text-white">
                  {result.certificate.certificateCode}
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <dt className="text-xs text-[#a39cb8]">Score</dt>
                <dd className="font-mono-tech mt-1 font-semibold text-[#3dc8ff]">
                  {result.certificate.totalScore}/100
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <dt className="text-xs text-[#a39cb8]">Player ID</dt>
                <dd className="font-mono-tech mt-1 font-semibold text-white">
                  {result.certificate.playerCode}
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <dt className="text-xs text-[#a39cb8]">Profile</dt>
                <dd className="mt-1 font-semibold text-[#c084fc]">
                  {result.certificate.archetypeTitle}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="text-center">
            <ShieldAlert className="mx-auto h-8 w-8 text-red-400" aria-hidden="true" />
            <h1 className="font-display mt-3 text-xl font-bold text-white">
              Certificate Not Found
            </h1>
            <p className="mt-1 text-sm text-[#a39cb8]">
              No Futureverse 2027 record matched code <span className="font-mono-tech">{code}</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
