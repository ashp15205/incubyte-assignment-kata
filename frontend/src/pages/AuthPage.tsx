import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password });
      setSession(result.token, result.user);
      navigate('/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'user' | 'admin') => {
    setMode('login');
    setError(null);
    if (role === 'admin') {
      setEmail('admin@incubyte.co');
      setPassword('Admin@123');
    } else {
      setEmail('user@incubyte.co');
      setPassword('User@123');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-110px)] max-w-[1240px] items-center justify-center border-x border-[#E5DEC9] bg-dot-subtle px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#D8D0C1] bg-white shadow-xl md:grid-cols-12">
        {/* Left Forest + Saffron Panel */}
        <div className="bg-dot-forest flex flex-col justify-between p-8 text-cream-soft md:col-span-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-saffron-glow">
              KATA · काता // ACCESS
            </p>
            <div className="mt-5 flex items-baseline gap-2.5">
              <h1 className="font-display text-3xl font-bold tracking-tight">Kata</h1>
              <span className="font-hindi text-lg font-medium text-saffron-glow">काता</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-forest-soft/90">
              Sign in as an <strong className="text-white">Attendee</strong> to book passes, or as
              an <strong className="text-saffron-glow">Organizer (Admin)</strong> to manage events
              and seat inventory.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-forest-soft">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-saffron-glow" />
              <span>Up to 10 tickets per guest per show</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-saffron-glow" />
              <span>Price-locked digital M-Ticket passes</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-saffron-glow" />
              <span className="font-hindi">सरल, पारदर्शी और विश्वसनीय बुकिंग</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:col-span-7">
          <h2 className="font-display text-xl font-bold text-ink">
            {mode === 'login' ? 'Sign In · प्रवेश करें' : 'Create Account · नया खाता'}
          </h2>
          <p className="mt-0.5 text-sm text-zinc-500">
            {mode === 'login'
              ? 'Access upcoming events and manage your passes'
              : 'Register to reserve seats in seconds'}
          </p>

          <div className="my-5 grid grid-cols-2 rounded-full border border-[#E5DEC9] bg-cream p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-full py-1.5 text-xs font-semibold transition ${
                mode === 'login' ? 'bg-forest text-cream-soft' : 'text-zinc-600 hover:text-ink'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`rounded-full py-1.5 text-xs font-semibold transition ${
                mode === 'register' ? 'bg-forest text-cream-soft' : 'text-zinc-600 hover:text-ink'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ashish Patil"
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest py-2.5 text-sm font-semibold text-cream-soft transition hover:bg-forest-dark disabled:opacity-60"
            >
              <span>
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#E5DEC9] bg-saffron-soft p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                Quick Demo Accounts
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('user')}
                  className="rounded-full border border-[#D8D0C1] bg-white px-3 py-1 font-mono text-xs font-medium text-ink hover:border-forest"
                >
                  Fill User
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin')}
                  className="rounded-full bg-forest px-3 py-1 font-mono text-xs font-medium text-cream-soft hover:bg-forest-dark"
                >
                  Fill Admin
                </button>
              </div>
            </div>
            <p className="mt-2 font-mono text-[11px] text-zinc-600">
              user@incubyte.co / User@123 &nbsp;|&nbsp; admin@incubyte.co / Admin@123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
