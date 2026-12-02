import { Link, useLocation } from 'react-router-dom';
import { Gamepad2, Home, LayoutDashboard, Trophy, UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function MobileBottomNav() {
  const { player } = useAuth();
  const { pathname } = useLocation();

  // Hide on admin console or while inside full-screen game play so it never crowds choices
  if (pathname.startsWith('/admin') || pathname.startsWith('/play')) {
    return null;
  }

  const isHome = pathname === '/';
  const isBoard = pathname.startsWith('/leaderboard');
  const isDash = pathname === '/dashboard' || pathname === '/profile' || pathname === '/certificate';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#090514]/92 backdrop-blur-xl md:hidden print:hidden"
      style={{
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="mx-auto grid max-w-md grid-cols-4 items-center px-2 pt-1.5">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium ${
            isHome ? 'text-[#32d2ff]' : 'text-white/65'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </Link>

        <Link
          to={player ? '/play' : '/register'}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold text-white"
        >
          <span className="fv-cta flex h-8 w-12 items-center justify-center rounded-full">
            {player ? (
              <Gamepad2 className="h-4 w-4 text-white" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4 text-white" aria-hidden="true" />
            )}
          </span>
          <span className="text-[#c084fc]">{player ? 'Play' : 'Enter'}</span>
        </Link>

        <Link
          to="/leaderboard/individual"
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium ${
            isBoard ? 'text-[#32d2ff]' : 'text-white/65'
          }`}
        >
          <Trophy className="h-5 w-5" aria-hidden="true" />
          <span>Ranks</span>
        </Link>

        <Link
          to={player ? '/dashboard' : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium ${
            isDash || pathname === '/login' ? 'text-[#32d2ff]' : 'text-white/65'
          }`}
        >
          <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
          <span>{player ? 'My ID' : 'Sign In'}</span>
        </Link>
      </div>
    </nav>
  );
}
