import { Calendar, MapPin, Tag, Users } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryColors: Record<string, string> = {
  concert: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  conference: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  theatre: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export function EventCard({ event, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const isDisabled = isSoldOut || hasStarted;

  const badgeStyle =
    categoryColors[event.category.toLowerCase()] ??
    'bg-slate-700/40 text-slate-300 border-slate-600';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg transition hover:border-slate-700">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badgeStyle}`}
          >
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-semibold text-white">{event.name}</h3>
        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{event.description}</p>
        )}

        <dl className="mt-4 space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd>{new Date(event.dateTime).toLocaleString()}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd>
              {isSoldOut ? (
                <span className="font-medium text-rose-400">Sold out</span>
              ) : (
                <span>{event.seatsAvailable} seats available</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <p className="text-xs text-slate-400">Ticket Price</p>
          <p className="text-lg font-bold text-white">₹{event.ticketPrice.toLocaleString()}</p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          {hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </article>
  );
}
