import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Ticket className="h-4 w-4" />
          </span>
          StagePass
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={navLinkClass('/')}>
            <Calendar className="h-4 w-4" />
            <span>Events</span>
          </Link>
          <Link to="/bookings" className={navLinkClass('/bookings')}>
            <Ticket className="h-4 w-4" />
            <span>My Bookings</span>
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" className={navLinkClass('/admin')}>
              <ShieldCheck className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs uppercase tracking-wider text-indigo-400">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Logout"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
