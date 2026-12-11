import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryMeta: Record<string, { labelHi: string; style: string }> = {
  concert: {
    labelHi: 'संगीत',
    style: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  conference: {
    labelHi: 'सम्मेलन',
    style: 'border-zinc-300 bg-zinc-100 text-zinc-800',
  },
  sports: {
    labelHi: 'खेल',
    style: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  theatre: {
    labelHi: 'नाटक',
    style: 'border-amber-200 bg-amber-50 text-amber-800',
  },
};

export function EventCard({ event, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const isLowSeats = !isSoldOut && !hasStarted && event.seatsAvailable <= 10;
  const isDisabled = isSoldOut || hasStarted;

  const meta = categoryMeta[event.category.toLowerCase()] ?? {
    labelHi: 'कार्यक्रम',
    style: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition duration-150 hover:border-zinc-950 hover:shadow-[4px_4px_0px_0px_#2563EB]">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold capitalize ${meta.style}`}
          >
            <span>{event.category}</span>
            <span className="font-hindi text-[11px] opacity-75">· {meta.labelHi}</span>
          </span>
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold tracking-tight text-zinc-950 group-hover:text-blue-600">
          {event.name}
        </h3>
        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {event.description}
          </p>
        )}

        <dl className="mt-4 space-y-2 border-t border-dashed border-zinc-200 pt-3.5 text-sm text-zinc-700">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-blue-600" />
            <dd className="font-mono text-xs">{new Date(event.dateTime).toLocaleString()}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-blue-600" />
              <dd>
                {isSoldOut ? (
                  <span className="font-semibold text-rose-600">Sold out</span>
                ) : (
                  <span className="font-medium text-zinc-900">
                    {event.seatsAvailable} seats available
                  </span>
                )}
              </dd>
            </div>
            {isLowSeats && (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-amber-800">
                Fast Filling
              </span>
            )}
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Pass Price · मूल्य
          </p>
          <p className="font-display text-2xl font-extrabold text-zinc-950">
            ₹{event.ticketPrice.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="inline-flex items-center gap-1 rounded-xl border border-zinc-950 bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:shadow-none"
        >
          <span>{hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}</span>
          {!isDisabled && <ArrowUpRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
