import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Trophy, LayoutDashboard, LogOut } from 'lucide-react';
import { FutureverseLogo } from '@/components/brand/FutureverseLogo';
import { useAuth } from '@/context/AuthContext';

const SECTION_LINKS = [
  { label: 'Missions', hash: 'levels' },
  { label: 'Avatars', hash: 'avatars' },
  { label: 'Battleground', hash: 'rankings' },
  { label: 'Rewards', hash: 'prizes' },
  { label: 'Rules', hash: 'faq' },
];

export function SiteHeader() {
  const { player, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = () => {
    setDrawerOpen(true);
    dialogRef.current?.showModal();
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    dialogRef.current?.close();
  };

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      closeDrawer();
    };
    dlg.addEventListener('cancel', onCancel);
    return () => dlg.removeEventListener('cancel', onCancel);
  }, []);

  const goToSection = (hash: string) => {
    closeDrawer();
    if (location.pathname !== '/') {
      navigate(`/#${hash}`);
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    closeDrawer();
    await logout();
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-6 sm:pt-3">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-[#070713]/85 px-3.5 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:h-16 sm:px-5">
          <Link to="/" aria-label="FUTUREVERSE 2027 Home" className="inline-flex items-center">
            <FutureverseLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex lg:gap-2">
            {SECTION_LINKS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => goToSection(item.hash)}
                className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-2 py-2 text-xs leading-none font-semibold uppercase tracking-wider text-white/75 transition hover:bg-white/[0.04] hover:text-[#00e5ff]"
              >
                {item.label}
              </button>
            ))}
            <Link
              to="/leaderboard/individual"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-2 py-2 text-xs leading-none font-semibold uppercase tracking-wider text-[#c4b5fd] transition hover:bg-white/[0.04] hover:text-white"
            >
              Rankings
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {player ? (
              <>
                <Link
                  to="/dashboard"
                  className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/[0.09] sm:inline-flex"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#00e5ff]" aria-hidden="true" />
                  Dashboard
                </Link>
                <Link
                  to="/play"
                  className="fv-cta inline-flex items-center rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
                >
                  Play
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/[0.08]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="fv-cta hidden items-center rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider text-white sm:inline-flex"
                >
                  Play Free
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="fv-mobile-drawer"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] p-2 text-white md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        id="fv-mobile-drawer"
        ref={dialogRef}
        aria-label="Mobile navigation"
        className="fv-drawer"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDrawer();
        }}
      >
        <div
          className="ml-auto flex h-[100svh] w-[min(20rem,84vw)] flex-col justify-between border-l border-[#00e5ff]/25 bg-[#070713] p-5 text-white shadow-2xl"
          style={{
            paddingTop: 'max(1.25rem, env(safe-area-inset-top, 0px))',
            paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <FutureverseLogo compact />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                autoFocus
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] p-2 text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile menu links" className="mt-5 flex flex-col gap-1">
              {SECTION_LINKS.map((item) => (
                <button
                  key={item.hash}
                  type="button"
                  onClick={() => goToSection(item.hash)}
                  className="flex w-full items-center rounded-xl px-3 py-3 text-left text-base font-medium text-white/85 hover:bg-white/[0.06]"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/leaderboard/individual"
                onClick={closeDrawer}
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-base font-medium text-[#00e5ff] hover:bg-white/[0.06]"
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                Live Rankings
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
            {player ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeDrawer}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard ({player.playerCode})
                </Link>
                <Link
                  to="/play"
                  onClick={closeDrawer}
                  className="fv-cta flex items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-white"
                >
                  Enter Arena
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs text-white/60 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  onClick={closeDrawer}
                  className="fv-cta flex items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-white"
                >
                  Start Free Run
                </Link>
                <Link
                  to="/login"
                  onClick={closeDrawer}
                  className="flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/90"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
