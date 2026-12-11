import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Sparkles, Ticket } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface DemoPass {
  code: string;
  title: string;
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
    city: 'Mahalakshmi Lawns, Pune',
    date: 'FRI • 06:30 PM IST',
    price: '₹899',
    seatsLeft: 65,
    passId: 'KT-8F29A1C4',
  },
  {
    code: 'KATA-CONF-2027',
    title: 'Software Craftsmanship & XP Sabha',
    city: 'Science City, Ahmedabad',
    date: 'SUN • 10:00 AM IST',
    price: '₹1,499',
    seatsLeft: 120,
    passId: 'KT-4D10E7B2',
  },
  {
    code: 'CRIC-SPRT-2027',
    title: 'Premier T20 Night Clash',
    city: 'Wankhede Stadium, Mumbai',
    date: 'SAT • 07:30 PM IST',
    price: '₹2,200',
    seatsLeft: 8,
    passId: 'KT-9A77C3E1',
  },
];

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
  const qrPayload = `KATA M-TICKET\nPass: ${current.passId}\nEvent: ${current.title} (${current.code})\nVenue: ${current.city}\nDate: ${current.date}\nPrice: ${current.price}`;

  return (
    <div className="relative mx-auto w-full max-w-md select-none">
      {/* Cobalt + Incubyte Teal Glow Backdrop */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-blue-600/15 via-incubyte-cyan/15 to-incubyte-lime/20 blur-2xl" />

      {/* Back Stacked Ghost Card */}
      <div className="absolute -right-2.5 top-3 h-full w-full rounded-3xl border border-[#CFD6DC] bg-incubyte-mint transition-all duration-500" />

      {/* Main Floating Animated M-Ticket */}
      <div className="animate-float-slow relative overflow-hidden rounded-3xl border-2 border-zinc-950 bg-white shadow-[8px_8px_0px_0px_#014D43]">
        {/* Shimmer Sweep Across Incubyte Teal Header */}
        <div className="relative overflow-hidden border-b border-zinc-200 bg-incubyte-teal px-5 py-4 text-white">
          <div className="animate-shimmer-slide pointer-events-none absolute inset-y-0 w-1/3 skew-x-12 bg-gradient-to-r from-transparent via-incubyte-lime/30 to-transparent" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Ticket className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs font-bold tracking-wider text-incubyte-cyan">
                {current.code}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-incubyte-lime px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-zinc-950">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-incubyte-teal" />
              M-TICKET LIVE
            </span>
          </div>
        </div>

        {/* Event Details */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold leading-snug text-zinc-950">
                {current.title}
              </h3>
              <div className="mt-2 space-y-1 text-xs text-zinc-600">
                <p className="flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-incubyte-teal" />
                  {current.city}
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[11px]">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  {current.date}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase text-zinc-400">Price</p>
              <p className="font-display text-2xl font-bold text-blue-600">{current.price}</p>
            </div>
          </div>

          {/* Live Animated Seat-Matrix Grid */}
          <div className="mt-4 rounded-2xl border border-[#CFD6DC] bg-dot-cobalt p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
              <span className="inline-flex items-center gap-1 text-incubyte-teal">
                <Sparkles className="h-3 w-3" />
                Live Seat Matrix
              </span>
              <span className="text-zinc-900">{current.seatsLeft} seats open</span>
            </div>

            <div className="grid grid-cols-12 gap-1.5">
              {Array.from({ length: TOTAL_MATRIX_SEATS }).map((_, idx) => {
                const isBooked = (idx + activeIndex * 7) % 5 === 0;
                const isActivePulse =
                  idx === pulseSeed || idx === (pulseSeed + 1) % TOTAL_MATRIX_SEATS;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 w-full rounded-sm transition-all duration-300 ${
                      isActivePulse
                        ? 'scale-125 bg-incubyte-teal shadow-[0_0_8px_rgba(1,77,67,0.75)]'
                        : isBooked
                          ? 'bg-zinc-300'
                          : 'bg-blue-500/80'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Perforated Stub with Laser Scanner Sweep + Real Scannable QR */}
        <div className="relative border-t-2 border-dashed border-zinc-200 bg-incubyte-mint/70 px-5 py-4">
          <div className="animate-scan-sweep pointer-events-none absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-blue-600 to-transparent shadow-[0_0_10px_#2563EB]" />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Scannable Gate Pass
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-zinc-950">
                <CheckCircle2 className="h-4 w-4 text-incubyte-teal" />
                {current.passId}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-300 bg-white p-1.5">
              <QRCodeSVG value={qrPayload} size={46} level="L" bgColor="#FFFFFF" fgColor="#09090B" />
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
              idx === activeIndex ? 'w-7 bg-incubyte-teal' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
