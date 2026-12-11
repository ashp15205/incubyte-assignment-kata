import { Calendar, Home, LogIn, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      location.pathname === path
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-zinc-600 hover:bg-blue-50 hover:text-zinc-950'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between border-x border-zinc-200 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-950 bg-blue-600 font-display text-sm font-extrabold text-white shadow-[2px_2px_0px_0px_#09090B]">
            k
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight text-zinc-950">
              Kata
            </span>
            <span className="font-hindi text-xs font-bold text-blue-600">काटा</span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
          <Link to="/" className={navLinkClass('/')}>
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          {user && (
            <>
              <Link to="/events" className={navLinkClass('/events')}>
                <Calendar className="h-3.5 w-3.5" />
                <span>Events</span>
              </Link>
              {user.role !== 'admin' && (
                <Link to="/bookings" className={navLinkClass('/bookings')}>
                  <Ticket className="h-3.5 w-3.5" />
                  <span>My Bookings</span>
                </Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className={navLinkClass('/admin')}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden border-r border-zinc-200 pr-3 text-right sm:block">
                <p className="text-xs font-bold text-zinc-950">{user.name}</p>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-zinc-950 hover:bg-blue-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-950 bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700"
            >
              <LogIn className="h-3.5 w-3.5 text-blue-200" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
