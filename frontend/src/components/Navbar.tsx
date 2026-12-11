import { Calendar, Home, LogIn, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
      location.pathname === path
        ? 'bg-forest text-cream-soft'
        : 'text-zinc-600 hover:bg-cream-sand hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DEC9] bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between border-x border-[#E5DEC9] px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest font-display text-sm font-bold text-cream-soft">
            k
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight text-ink">Kata</span>
            <span className="font-hindi text-xs font-semibold text-saffron">काता</span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-[#E5DEC9] bg-white/90 p-1">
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
              <Link to="/bookings" className={navLinkClass('/bookings')}>
                <Ticket className="h-3.5 w-3.5" />
                <span>My Bookings</span>
              </Link>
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
              <div className="hidden border-r border-[#E5DEC9] pr-3 text-right sm:block">
                <p className="text-xs font-semibold text-ink">{user.name}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-forest">
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D0C1] bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-forest hover:bg-forest hover:text-cream-soft"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-1.5 text-xs font-medium text-cream-soft transition hover:bg-forest-dark"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
