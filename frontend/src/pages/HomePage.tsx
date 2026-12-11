import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles, Ticket, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const platformHighlights = [
  {
    icon: Ticket,
    tag: '01 · INSTANT PASSES',
    title: 'Digital M-Tickets in Seconds',
    titleHi: 'त्वरित डिजिटल पास',
    desc: 'Confirm your seats and get your M-Ticket pass code immediately in My Bookings—ready for entry at the venue gate.',
  },
  {
    icon: ShieldCheck,
    tag: '02 · FAIR ACCESS',
    title: 'Up to 10 Tickets Per Guest',
    titleHi: 'निष्पक्ष टिकट सीमा',
    desc: 'Fair per-account booking limits stop hoarding on high-demand concerts and match nights so real fans get seats.',
  },
  {
    icon: CalendarCheck,
    tag: '03 · PRICE LOCKED',
    title: 'Guaranteed Checkout Price',
    titleHi: 'निश्चित मूल्य गारंटी',
    desc: 'The ticket price you see at checkout is locked on your pass—even if later release tiers change.',
  },
  {
    icon: Undo2,
    tag: '04 · FLEXIBLE PLANS',
    title: 'Hassle-Free Pre-Show Cancel',
    titleHi: 'आसान रद्दीकरण',
    desc: 'Plans changed? Cancel any confirmed booking right up until showtime and release your seats back instantly.',
  },
];

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-[1240px] border-x border-[#E5DEC9] bg-cream-soft">
      {/* Announcement Strip (Sarvam Saffron + Wispr Cream) */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-[#E5DEC9] bg-saffron-soft px-4 py-2 text-center font-mono text-[11px] text-ink">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-saffron" />
        <span>KATA · काता — Live Concerts, Theatre, Conferences &amp; Sports Across India</span>
        <Link
          to={user ? '/events' : '/auth'}
          className="inline-flex items-center gap-1 font-bold text-forest underline underline-offset-4 hover:text-saffron"
        >
          <span>{user ? 'Browse Shows' : 'Sign In'}</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Editorial Hero (Wispr Forest Teal + Sarvam Saffron Warmth) */}
      <section className="bg-dot-forest relative overflow-hidden border-b border-[#E5DEC9] px-6 py-16 text-cream-soft sm:px-12 sm:py-24">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-saffron-glow/50 bg-white/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-saffron-glow">
            <Sparkles className="h-3 w-3" />
            <span>Kata · काता // Event Ticket Booking System</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-cream-soft sm:text-6xl">
            Book live shows,
            <br />
            <span className="text-saffron-glow">without the chaos.</span>
          </h1>

          <p className="mt-4 font-hindi text-lg font-medium text-cream-sand sm:text-xl">
            काता — संगीत, नाटक, खेल और सम्मेलनों के लिए आपका भरोसेमंद टिकट मंच।
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-forest-soft/90 sm:text-base">
            Discover upcoming concerts, stadium clashes, stage theatre, and summits across Pune,
            Mumbai, Ahmedabad, Bengaluru, and Jaipur. Real-time seat availability, instant M-Tickets,
            and simple cancellations.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/events' : '/auth'}
              className="inline-flex items-center gap-2 rounded-full bg-saffron-glow px-6 py-3 text-sm font-bold text-ink transition hover:bg-cream-soft"
            >
              <span>{user ? 'Explore Upcoming Events' : 'Get Started / Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-cream-soft/30 bg-white/10 px-5 py-3 text-sm font-medium text-cream-soft transition hover:border-saffron-glow"
              >
                <span>Open Organizer Console</span>
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Telemetry Strip */}
        <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/15 pt-8 sm:grid-cols-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-forest-soft/70">
              Cities
            </p>
            <p className="mt-1 font-display text-xl font-bold text-cream-soft">5+ Hubs</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-forest-soft/70">
              Booking Limit
            </p>
            <p className="mt-1 font-display text-xl font-bold text-saffron-glow">
              Up to 10 / Guest
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-forest-soft/70">
              Entry Pass
            </p>
            <p className="mt-1 font-display text-xl font-bold text-cream-soft">Instant M-Ticket</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-forest-soft/70">
              Categories
            </p>
            <p className="mt-1 font-display text-xl font-bold text-saffron-glow">4 Live Genres</p>
          </div>
        </div>
      </section>

      {/* Platform Experience Grid */}
      <section className="border-b border-[#E5DEC9] px-6 py-14 sm:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-saffron">
              WHY BOOK WITH KATA · काता क्यों चुनें
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Seamless from seat selection to venue entry.
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#E5DEC9] md:grid-cols-2">
          {platformHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.tag} className="bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-forest">
                    {item.tag}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DEC9] bg-lavender-soft text-ink">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{item.title}</h3>
                <p className="font-hindi text-xs font-medium text-saffron">{item.titleHi}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
