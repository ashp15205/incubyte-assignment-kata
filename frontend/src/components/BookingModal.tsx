import { FormEvent, useState } from 'react';
import { Minus, Plus, ShieldCheck, Ticket, X } from 'lucide-react';
import { EventItem } from '../types';

const MAX_TICKETS_PER_USER = 10;

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [ticketsInput, setTicketsInput] = useState<string>('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxAllowed = Math.min(event.seatsAvailable, MAX_TICKETS_PER_USER);
  const parsedTickets = Number(ticketsInput);
  const validPreviewCount =
    ticketsInput.trim() !== '' && Number.isInteger(parsedTickets) && parsedTickets >= 1
      ? parsedTickets
      : 0;
  const total = (event.ticketPrice * validPreviewCount).toFixed(2);

  const stepTickets = (delta: number) => {
    setError(null);
    const current = Number.isInteger(parsedTickets) && parsedTickets >= 1 ? parsedTickets : 1;
    const next = Math.min(maxAllowed, Math.max(1, current + delta));
    setTicketsInput(String(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (ticketsInput.trim() === '' || !Number.isInteger(parsedTickets) || parsedTickets < 1) {
      setError('Please enter a whole number of at least 1 ticket');
      return;
    }
    if (parsedTickets > event.seatsAvailable) {
      setError(`Only ${event.seatsAvailable} seats available`);
      return;
    }
    if (parsedTickets > MAX_TICKETS_PER_USER) {
      setError(`Maximum ${MAX_TICKETS_PER_USER} tickets allowed per user per event`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, parsedTickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-zinc-950 bg-white shadow-[8px_8px_0px_0px_#2563EB]">
        <div className="bg-dot-cobalt border-b border-zinc-200 px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-700">
                  <Ticket className="h-3 w-3" />
                  {event.eventCode}
                </span>
                <span className="font-hindi text-xs font-semibold text-zinc-600">टिकट बुकिंग</span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-zinc-950">{event.name}</h2>
              <p className="text-xs text-zinc-600">{event.venue}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-600 transition hover:border-zinc-950 hover:text-zinc-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="ticket-count" className="block text-sm font-bold text-zinc-950">
                Number of Tickets (Max {maxAllowed})
              </label>
              <span className="font-mono text-xs text-zinc-500">
                ₹{event.ticketPrice.toLocaleString()} / seat
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                onClick={() => stepTickets(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-300 bg-zinc-50 text-zinc-900 hover:border-zinc-950"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={maxAllowed}
                step={1}
                value={ticketsInput}
                onChange={(e) => {
                  setError(null);
                  setTicketsInput(e.target.value);
                }}
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-center font-display text-xl font-extrabold text-zinc-950 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                onClick={() => stepTickets(1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-300 bg-zinc-50 text-zinc-900 hover:border-zinc-950"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              Limit: up to {MAX_TICKETS_PER_USER} passes per account for this event
            </p>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-zinc-700">Total Amount · कुल राशि</p>
              <p className="font-mono text-xs text-zinc-500">
                {validPreviewCount} × ₹{event.ticketPrice.toLocaleString()}
              </p>
            </div>
            <span className="font-display text-2xl font-extrabold text-blue-600">
              ₹{Number(total).toLocaleString()}
            </span>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl border border-zinc-950 bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
