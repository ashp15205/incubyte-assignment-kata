import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles, Ticket, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TicketShowcase } from '../components/TicketShowcase';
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

const marqueeItems = [
  'PUNE • RAGA & INDIE ECHOES',
  'AHMEDABAD • XP & CRAFTSMANSHIP SABHA',
  'MUMBAI • PREMIER T20 NIGHT CLASH',
  'BENGALURU • NATYA MANCH REVIVAL',
  'JAIPUR • FOLK & SUFI TWILIGHT',
];

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-[1240px] border-x border-zinc-200 bg-white">
      {/* Announcement Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-zinc-200 bg-blue-50 px-4 py-2 text-center font-mono text-[11px] text-zinc-900">
        <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
        <span>KATA · काता — Live Concerts, Theatre, Conferences &amp; Sports Across India</span>
        <Link
          to={user ? '/events' : '/auth'}
          className="inline-flex items-center gap-1 font-bold text-blue-600 underline underline-offset-4 hover:text-blue-800"
        >
          <span>{user ? 'Browse Shows' : 'Sign In'}</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* 2-Column Split Hero (Crisp White + Electric Cobalt + Animated Ticket Showcase) */}
      <section className="bg-dot-hero border-b border-zinc-200 px-6 py-12 sm:px-12 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span>Kata · काता // Event Ticket Booking System</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight text-zinc-950 sm:text-6xl">
              Book live shows,
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                without the chaos.
              </span>
            </h1>

            <p className="mt-4 font-hindi text-lg font-semibold text-zinc-800 sm:text-xl">
              काता — संगीत, नाटक, खेल और सम्मेलनों के लिए आपका भरोसेमंद टिकट मंच।
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              Discover upcoming concerts, stadium clashes, stage theatre, and summits across Pune,
              Mumbai, Ahmedabad, Bengaluru, and Jaipur. Real-time seat availability, instant
              M-Tickets, and effortless pre-show cancellations.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={user ? '/events' : '/auth'}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-950 bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-[4px_4px_0px_0px_#09090B] transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <span>{user ? 'Explore Upcoming Events' : 'Get Started / Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {user && user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-950"
                >
                  <span>Open Organizer Console</span>
                </Link>
              )}
            </div>

            {/* High-Contrast Stats Row */}
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Cities</p>
                <p className="mt-1 font-display text-xl font-extrabold text-zinc-950">5+ Hubs</p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Guest Limit
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-blue-600">
                  Max 10
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Entry Pass
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-zinc-950">
                  M-Ticket
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Genres
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-blue-600">4 Live</p>
              </div>
            </div>
          </div>

          {/* Right Animated Interactive Ticket Showcase */}
          <div className="lg:col-span-5">
            <TicketShowcase />
          </div>
        </div>
      </section>

      {/* Scrolling Live City & Show Marquee Ticker */}
      <div className="overflow-hidden border-b border-zinc-200 bg-zinc-950 py-2.5 text-white">
        <div className="animate-marquee-scroll flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs tracking-wider">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Platform Experience Grid */}
      <section className="border-b border-zinc-200 px-6 py-14 sm:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">
              WHY BOOK WITH KATA · काता क्यों चुनें
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
              Seamless from seat selection to venue entry.
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {platformHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.tag}
                className="group rounded-2xl border border-zinc-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-zinc-950 hover:shadow-[5px_5px_0px_0px_#2563EB] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-blue-600">
                    {item.tag}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-zinc-950">{item.title}</h3>
                <p className="font-hindi text-xs font-semibold text-blue-600">{item.titleHi}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
