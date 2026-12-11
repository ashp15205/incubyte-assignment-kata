import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, QrCode, Sparkles, Ticket } from 'lucide-react';

interface DemoPass {
  code: string;
  title: string;
  titleHi: string;
  city: string;
  date: string;
  price: string;
  seatsLeft: number;
  passId: string;
}

const SHOWCASE_PASSES: DemoPass[] = [
  {
    code: 'RAGA-CONC-2027',
    title: 'Raga & Indie Echoes — Live Mehfil',
    titleHi: 'राग एवं इंडी महफ़िल',
    city: 'Mahalakshmi Lawns, Pune',
    date: 'FRI • 06:30 PM IST',
    price: '₹899',
    seatsLeft: 65,
    passId: 'KT-8F29A1C4',
  },
  {
    code: 'KATA-CONF-2027',
    title: 'Software Craftsmanship & XP Sabha',
    titleHi: 'सॉफ़्टवेयर शिल्प सभा',
    city: 'Science City, Ahmedabad',
    date: 'SUN • 10:00 AM IST',
    price: '₹1,499',
    seatsLeft: 120,
    passId: 'KT-4D10E7B2',
  },
  {
    code: 'CRIC-SPRT-2027',
    title: 'Premier T20 Night Clash',
    titleHi: 'प्रीमियर टी20 नाइट क्लैश',
    city: 'Wankhede Stadium, Mumbai',
    date: 'SAT • 07:30 PM IST',
    price: '₹2,200',
    seatsLeft: 8,
    passId: 'KT-9A77C3E1',
  },
];

// 36-dot interactive visual seat matrix (6x6)
const TOTAL_MATRIX_SEATS = 36;

export function TicketShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pulseSeed, setPulseSeed] = useState(0);

  useEffect(() => {
    const passTimer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_PASSES.length);
    }, 3400);
    const seatTimer = setInterval(() => {
      setPulseSeed((prev) => (prev + 1) % TOTAL_MATRIX_SEATS);
    }, 650);
    return () => {
      clearInterval(passTimer);
      clearInterval(seatTimer);
    };
  }, []);

  const current = SHOWCASE_PASSES[activeIndex];

  return (
    <div className="relative mx-auto w-full max-w-md select-none">
      {/* Soft Cobalt Glow Backdrop */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-blue-600/15 via-sky-400/10 to-indigo-500/15 blur-2xl" />

      {/* Back Stacked Ghost Card */}
      <div className="absolute -right-2.5 top-3 h-full w-full rounded-3xl border border-blue-200 bg-blue-50/70 transition-all duration-500" />

      {/* Main Floating Animated M-Ticket */}
      <div className="animate-float-slow relative overflow-hidden rounded-3xl border-2 border-zinc-950 bg-white shadow-[8px_8px_0px_0px_#2563EB]">
        {/* Shimmer Sweep Across Header */}
        <div className="relative overflow-hidden border-b border-zinc-200 bg-zinc-950 px-5 py-4 text-white">
          <div className="animate-shimmer-slide pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-blue-500/25 to-transparent skew-x-12" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Ticket className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs font-bold tracking-wider text-blue-300">
                {current.code}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
              M-TICKET LIVE
            </span>
          </div>
        </div>

        {/* Event Details */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-hindi text-xs font-semibold text-blue-600">{current.titleHi}</p>
              <h3 className="mt-0.5 text-lg font-extrabold leading-snug text-zinc-950">
                {current.title}
              </h3>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase text-zinc-400">Price</p>
              <p className="font-display text-2xl font-extrabold text-blue-600">{current.price}</p>
            </div>
          </div>

          <div className="mt-3 space-y-1.5 text-xs text-zinc-600">
            <p className="flex items-center gap-1.5 font-medium">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              {current.city}
            </p>
            <p className="flex items-center gap-1.5 font-mono text-[11px]">
              <Calendar className="h-3.5 w-3.5 text-blue-600" />
              {current.date}
            </p>
          </div>

          {/* Live Animated Seat-Matrix Grid (context.dev dot-matrix vibe) */}
          <div className="mt-4 rounded-2xl border border-zinc-200 bg-dot-cobalt p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
              <span className="inline-flex items-center gap-1 text-blue-700">
                <Sparkles className="h-3 w-3" />
                Live Seat Matrix
              </span>
              <span className="text-zinc-900">{current.seatsLeft} seats open</span>
            </div>

            <div className="grid grid-cols-12 gap-1.5">
              {Array.from({ length: TOTAL_MATRIX_SEATS }).map((_, idx) => {
                const isBooked = (idx + activeIndex * 7) % 5 === 0;
                const isActivePulse = idx === pulseSeed || idx === (pulseSeed + 1) % TOTAL_MATRIX_SEATS;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 w-full rounded-sm transition-all duration-300 ${
                      isActivePulse
                        ? 'scale-125 bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.8)]'
                        : isBooked
                          ? 'bg-zinc-300'
                          : 'bg-blue-400/75'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Perforated Stub with Laser Scanner Sweep */}
        <div className="relative border-t-2 border-dashed border-zinc-200 bg-zinc-50 px-5 py-4">
          <div className="animate-scan-sweep pointer-events-none absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-blue-600 to-transparent shadow-[0_0_10px_#2563EB]" />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Verified Gate Pass
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-zinc-950">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {current.passId}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-900">
              <QrCode className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Pass Selector Dots */}
      <div className="mt-5 flex items-center justify-center gap-2">
        {SHOWCASE_PASSES.map((pass, idx) => (
          <button
            key={pass.code}
            type="button"
            aria-label={`Preview ${pass.title}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === activeIndex ? 'w-7 bg-blue-600' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
