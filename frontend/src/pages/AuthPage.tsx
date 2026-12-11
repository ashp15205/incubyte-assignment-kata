import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Ticket } from 'lucide-react';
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
      navigate('/');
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
    <div className="bg-dot-matrix flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-zinc-950 bg-white shadow-[8px_8px_0px_0px_#2563EB] md:grid-cols-12">
        {/* Left Cobalt Dot-Matrix Craft Panel */}
        <div className="bg-dot-matrix-cobalt flex flex-col justify-between p-8 text-white md:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Kata · काता // Craftsmanship</span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 bg-zinc-950 text-white">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">KataPass</h1>
                <p className="font-hindi text-sm text-blue-100">कातापास · भारतीय शिल्प मंच</p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-blue-50">
              Precision event ticketing engineered through{' '}
              <strong className="text-white">Red-Green-Refactor TDD</strong>, atomic inventory
              transactions, and SOLID architecture.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-white/20 pt-5 text-xs text-blue-50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
              <span>Atomic seat locking & zero oversell</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
              <span>Price-locked passes & instant cancellation</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
              <span className="font-hindi">सरल, पारदर्शी और विश्वसनीय अनुभव</span>
            </div>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="p-8 md:col-span-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-zinc-950">
                {mode === 'login' ? 'Sign In · प्रवेश करें' : 'Create Account · नया खाता'}
              </h2>
              <p className="mt-0.5 text-sm text-zinc-500">
                {mode === 'login'
                  ? 'Access upcoming events and manage your passes'
                  : 'Register to book tickets in seconds'}
              </p>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl border border-zinc-200 bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'border border-zinc-950 bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900'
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
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'border border-zinc-950 bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-zinc-800">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ashish Patil"
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-zinc-800">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-zinc-800">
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
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-950 bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-[3px_3px_0px_0px_#09090B] transition hover:bg-blue-700 disabled:opacity-60"
            >
              <span>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Quick Demo Accounts
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('user')}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 font-mono text-xs font-medium text-zinc-800 hover:border-blue-600 hover:text-blue-600"
                >
                  Fill User
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin')}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-medium text-blue-700 hover:border-blue-600"
                >
                  Fill Admin
                </button>
              </div>
            </div>
            <p className="mt-2 font-mono text-[11px] text-zinc-500">
              user@incubyte.co / User@123 &nbsp;|&nbsp; admin@incubyte.co / Admin@123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
