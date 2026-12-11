import { ArrowUpRight, Calendar, MapPin, ShieldCheck, Users } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
  isOrganizer?: boolean;
}

const categoryMeta: Record<string, { labelHi: string; style: string }> = {
  concert: {
    labelHi: 'संगीत',
    style: 'border-[#DCD6F7] bg-lavender-soft text-ink',
  },
  conference: {
    labelHi: 'सम्मेलन',
    style: 'border-[#CFE3DF] bg-forest-soft text-forest',
  },
  sports: {
    labelHi: 'खेल',
    style: 'border-[#F5D3BC] bg-saffron-soft text-saffron',
  },
  theatre: {
    labelHi: 'नाटक',
    style: 'border-[#E5DEC9] bg-cream-sand text-ink',
  },
};

export function EventCard({ event, onBook, isOrganizer = false }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const isLowSeats = !isSoldOut && !hasStarted && event.seatsAvailable <= 10;
  const isDisabled = isSoldOut || hasStarted || isOrganizer;

  const meta = categoryMeta[event.category.toLowerCase()] ?? {
    labelHi: 'कार्यक्रम',
    style: 'border-[#E5DEC9] bg-cream text-ink',
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-5 transition duration-150 hover:border-forest">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${meta.style}`}
          >
            <span>{event.category}</span>
            <span className="font-hindi opacity-75">· {meta.labelHi}</span>
          </span>
          <span className="rounded border border-[#E5DEC9] bg-cream px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600">
            {event.eventCode}
          </span>
        </div>

        <h3 className="font-display text-lg font-bold tracking-tight text-ink">{event.name}</h3>
        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
            {event.description}
          </p>
        )}

        <dl className="mt-4 space-y-2 border-t border-dashed border-[#E5DEC9] pt-3.5 text-sm text-zinc-700">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-forest" />
            <dd className="font-mono text-xs">{new Date(event.dateTime).toLocaleString()}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-forest" />
            <dd className="truncate text-xs font-medium">{event.venue}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-forest" />
              <dd className="text-xs">
                {isSoldOut ? (
                  <span className="font-semibold text-rose-600">Sold out</span>
                ) : (
                  <span className="font-medium text-ink">
                    {event.seatsAvailable} seats available
                  </span>
                )}
              </dd>
            </div>
            {isLowSeats && (
              <span className="rounded-full bg-saffron-soft px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-saffron">
                Filling Fast
              </span>
            )}
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E5DEC9] pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Pass · मूल्य
          </p>
          <p className="font-display text-2xl font-bold text-ink">
            ₹{event.ticketPrice.toLocaleString()}
          </p>
        </div>

        {isOrganizer ? (
          <span
            title="Organizers manage inventory in Admin Console instead of booking"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CFE3DF] bg-forest-soft px-3.5 py-2 font-mono text-[11px] font-semibold text-forest"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Organizer View
          </span>
        ) : (
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook(event)}
            className="inline-flex items-center gap-1 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream-soft transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:bg-cream-sand disabled:text-zinc-400"
          >
            <span>{hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}</span>
            {!isDisabled && <ArrowUpRight className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </article>
  );
}
