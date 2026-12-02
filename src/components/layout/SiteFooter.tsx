import { Link } from 'react-router-dom';
import { FutureverseLogo } from '@/components/brand/FutureverseLogo';

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-[#07050d]/85">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <FutureverseLogo />
            <p className="mt-4 text-sm leading-relaxed text-[#a39cb8]">
              An independent digital student championship powered by{' '}
              <span className="font-semibold text-white">EduxMedia</span>. Open to
              undergraduate students across India.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Championship
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#a39cb8]">
              <li>
                <Link to="/#levels" className="hover:text-white">
                  The five levels
                </Link>
              </li>
              <li>
                <Link to="/#rankings" className="hover:text-white">
                  Rankings
                </Link>
              </li>
              <li>
                <Link to="/#prizes" className="hover:text-white">
                  Prizes &amp; certificates
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Players
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#a39cb8]">
              <li>
                <Link to="/register" className="hover:text-white">
                  Register
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/leaderboard/individual" className="hover:text-white">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Trust &amp; Ops
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#a39cb8]">
              <li>
                <Link to="/#privacy" className="hover:text-white">
                  Data &amp; consent
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/5 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© 2027 EduxMedia. FUTUREVERSE 2027. All rights reserved.</p>
          <p className="font-mono-tech tracking-wider text-[#c084fc]/80">
            THE FUTURE IS YOURS TO DESIGN.
          </p>
        </div>
      </div>
    </footer>
  );
}
