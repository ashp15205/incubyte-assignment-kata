import { ArrowRight, Lock, ShieldCheck, Sparkles, Ticket, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const craftPillars = [
  {
    icon: Lock,
    tag: '01 · ATOMICITY',
    title: 'Zero-Oversell Seat Locking',
    titleHi: 'सटीक सीट आरक्षण',
    desc: 'Every reservation executes inside a database transaction with conditional seat guards—concurrent requests never double-sell.',
  },
  {
    icon: ShieldCheck,
    tag: '02 · ANTI-SCALPING',
    title: '10-Ticket Per-User Cap',
    titleHi: 'निष्पक्ष टिकट सीमा',
    desc: 'Built like District & BookMyShow: active confirmed tickets are capped at 10 per attendee per show, restoring automatically on cancel.',
  },
  {
    icon: Ticket,
    tag: '03 · M-TICKET PASSES',
    title: 'Price-Locked Digital Stubs',
    titleHi: 'सुरक्षित डिजिटल पास',
    desc: 'Ticket prices are snapshotted at checkout. View pass codes, copy M-Ticket IDs, and cancel before curtain rise.',
  },
  {
    icon: Zap,
    tag: '04 · ROLE CLARITY',
    title: 'Organizer vs. Attendee Flow',
    titleHi: 'स्पष्ट भूमिका विभाजन',
    desc: 'Organizers manage events, pricing, and +seat batches in the Admin Console—separated cleanly from attendee checkout.',
  },
];

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-[1240px] border-x border-zinc-200 bg-white">
      {/* Announcement Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-zinc-200 bg-sage-soft px-4 py-2 text-center font-mono text-[11px] text-zinc-800">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-charcoal" />
        <span>KATA · काता — Atomic Ticketing Engine &amp; 10-Ticket Anti-Scalping Live</span>
        <Link
          to={user ? '/events' : '/auth'}
          className="inline-flex items-center gap-1 font-bold text-black underline underline-offset-4 hover:text-sage-deep"
        >
          <span>{user ? 'Open Events' : 'Try Demo'}</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Editorial Hero (wafer.ai contrast + context.dev dot-matrix) */}
      <section className="bg-dot-charcoal relative overflow-hidden border-b border-zinc-200 px-6 py-16 text-white sm:px-12 sm:py-24">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sage/40 bg-white/5 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-sage">
            <Sparkles className="h-3 w-3" />
            <span>Kata · काता // Software Craftsmanship</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Live experiences,
            <br />
            <span className="text-sage">engineered with craft.</span>
          </h1>

          <p className="mt-4 font-hindi text-lg font-medium text-zinc-300 sm:text-xl">
            काता — कला, संगीत और खेल आयोजनों की पारदर्शी टिकट बुकिंग प्रणाली।
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Discover curated concerts, craftsmanship summits, stadium clashes, and theatre across
            India—powered by Red-Green-Refactor TDD, SOLID TypeScript, and atomic inventory.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/events' : '/auth'}
              className="inline-flex items-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-bold text-black transition hover:bg-white"
            >
              <span>{user ? 'Explore Upcoming Events' : 'Get Started / Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:border-sage"
              >
                <span>Open Organizer Console</span>
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Architectural Telemetry Strip */}
        <div className="mt-14 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-8 sm:grid-cols-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Architecture
            </p>
            <p className="mt-1 font-display text-xl font-bold text-white">SOLID + DIP</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Booking Guard
            </p>
            <p className="mt-1 font-display text-xl font-bold text-sage">Max 10 / User</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Concurrency
            </p>
            <p className="mt-1 font-display text-xl font-bold text-white">Atomic TX</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Methodology
            </p>
            <p className="mt-1 font-display text-xl font-bold text-sage">TDD Kata</p>
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars Grid */}
      <section className="border-b border-zinc-200 px-6 py-14 sm:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-sage-deep">
              BUILT AROUND REAL TICKETING · शिल्प सिद्धांत
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Designed like District &amp; BookMyShow. Tested like an XP Kata.
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 md:grid-cols-2">
          {craftPillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.tag} className="bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-sage-deep">
                    {item.tag}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-sage-soft text-black">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-black">{item.title}</h3>
                <p className="font-hindi text-xs font-medium text-sage-deep">{item.titleHi}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
