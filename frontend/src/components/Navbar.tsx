import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'border-zinc-950 bg-blue-600 text-white shadow-[2px_2px_0px_0px_#09090B]'
        : 'border-transparent text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-950 bg-blue-600 text-white shadow-[2px_2px_0px_0px_#09090B]">
            <Ticket className="h-4 w-4" />
          </span>
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-extrabold tracking-tight text-zinc-950">
                KataPass
              </span>
              <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-hindi text-[11px] font-semibold text-blue-700">
                कातापास
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              Kata · काता // Craft Ticketing
            </p>
          </div>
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
          <div className="hidden border-r border-zinc-200 pr-3 text-right sm:block">
            <p className="text-sm font-semibold text-zinc-950">{user.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-blue-600">
              role:{user.role}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Logout"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
