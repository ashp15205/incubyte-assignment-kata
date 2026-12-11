import { Calendar, Check, Copy, MapPin, Printer, Ticket, User, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { BookingItem } from '../types';

interface TicketPassModalProps {
  booking: BookingItem;
  attendeeName?: string;
  onClose: () => void;
}

export function TicketPassModal({ booking, attendeeName, onClose }: TicketPassModalProps) {
  const [copied, setCopied] = useState(false);
  const passCode = `KT-${booking.id.slice(0, 8).toUpperCase()}`;

  const qrPayload = [
    'KATA M-TICKET',
    `Pass: ${passCode}`,
    `Status: ${booking.status.toUpperCase()}`,
    `Event: ${booking.event.name} (${booking.event.eventCode})`,
    `Venue: ${booking.event.venue}`,
    `Date: ${new Date(booking.event.dateTime).toLocaleString()}`,
    `Guest: ${attendeeName || 'Registered Attendee'}`,
    `Tickets: ${booking.tickets}`,
    `Total Paid: INR ${booking.totalPrice}`,
  ].join('\n');

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(passCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`M-Ticket Pass ${passCode}`}
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-zinc-950 bg-white shadow-[8px_8px_0px_0px_#014D43]">
        {/* Header (Incubyte Deep Teal + Lime) */}
        <div className="flex items-start justify-between border-b border-zinc-200 bg-incubyte-teal px-6 py-5 text-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-incubyte-lime px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-950">
                <Ticket className="h-3 w-3" />
                M-TICKET
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  booking.status === 'confirmed'
                    ? 'bg-emerald-400/20 text-incubyte-lime'
                    : 'bg-rose-500/25 text-rose-200'
                }`}
              >
                {booking.status}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug text-white">
              {booking.event.name}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-incubyte-cyan">{booking.event.eventCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pass modal"
            className="rounded-lg border border-white/20 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#CFD6DC] bg-incubyte-mint p-4">
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-incubyte-teal">
                Pass Code
              </p>
              <p className="font-mono text-lg font-bold tracking-wider text-zinc-950">
                {passCode}
              </p>
              <p className="text-[11px] leading-snug text-zinc-600">
                Scan QR at gate to view pass, guest &amp; seat details.
              </p>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-blue-700 hover:border-blue-600"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>

            {/* Real Scannable QR Code SVG */}
            <div
              className="shrink-0 rounded-xl border border-zinc-300 bg-white p-2.5 shadow-sm"
              aria-label="QR verification matrix"
            >
              <QRCodeSVG
                value={qrPayload}
                size={104}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#09090B"
              />
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div className="col-span-2">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Venue
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-zinc-950">
                <MapPin className="h-3.5 w-3.5 text-incubyte-teal" />
                {booking.event.venue}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Date &amp; Time
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-mono text-zinc-900">
                <Calendar className="h-3.5 w-3.5 text-incubyte-teal" />
                {new Date(booking.event.dateTime).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Guest
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-zinc-950">
                <User className="h-3.5 w-3.5 text-incubyte-teal" />
                {attendeeName || 'Registered Attendee'}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-zinc-200 pt-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Admits
              </p>
              <p className="font-display text-lg font-bold text-zinc-950">
                {booking.tickets} {booking.tickets === 1 ? 'Guest' : 'Guests'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Total Paid (Locked)
              </p>
              <p className="font-display text-2xl font-bold text-blue-600">
                ₹{booking.totalPrice.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:border-zinc-950"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Pass
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-950 bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
