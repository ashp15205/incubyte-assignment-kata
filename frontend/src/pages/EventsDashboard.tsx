import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useAuth } from '../context/AuthContext';
import { EventItem, EventSearchParams } from '../types';

export function EventsDashboard() {
  const { user } = useAuth();
  const isOrganizer = user?.role === 'admin';

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUpcoming();
  }, [loadUpcoming]);

  const handleSearch = async (params: EventSearchParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.searchEvents(params);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBookConfirm = async (eventId: string, tickets: number) => {
    const booking = await api.bookTickets(eventId, tickets);
    setToast(`M-Ticket confirmed: ${booking.tickets} pass(es) — Total ₹${booking.totalPrice}`);
    await loadUpcoming();
    setTimeout(() => setToast(null), 5000);
  };

  const totalSeats = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);
  const distinctCategories = new Set(events.map((ev) => ev.category)).size;

  return (
    <main className="mx-auto min-h-[calc(100vh-110px)] max-w-[1240px] border-x border-zinc-200 bg-white px-4 py-8 sm:px-8">
      <section className="bg-dot-cobalt mb-6 rounded-3xl border border-zinc-200 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
              <span>LIVE SHOWS · काटा</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
              Upcoming Events{' '}
              <span className="font-hindi font-semibold text-blue-600">· आगामी कार्यक्रम</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-600">
              Explore live concerts, conferences, sports, and theatre across Indian cities.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Events</p>
              <p className="font-display text-2xl font-extrabold text-zinc-950">{events.length}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Open Seats
              </p>
              <p className="font-display text-2xl font-bold text-blue-600">{totalSeats}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Genres
              </p>
              <p className="font-display text-2xl font-extrabold text-zinc-950">
                {distinctCategories}
              </p>
            </div>
          </div>
        </div>

        {isOrganizer && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-800">
            <span className="inline-flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Signed in as Organizer (Admin). Ticket purchasing is disabled for organizer accounts.
            </span>
            <Link
              to="/admin"
              className="rounded-xl bg-blue-600 px-3.5 py-1.5 font-bold text-white hover:bg-blue-700"
            >
              Manage in Console →
            </Link>
          </div>
        )}
      </section>

      <SearchFilterBar onSearch={handleSearch} onReset={loadUpcoming} />

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <Terminal className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-zinc-900">
            No upcoming events match your criteria.
          </p>
          <p className="mt-1 font-hindi text-sm text-zinc-500">
            कोई कार्यक्रम नहीं मिला — कृपया फ़िल्टर रीसेट करें।
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBook={setSelectedEvent}
              isOrganizer={isOrganizer}
            />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleBookConfirm}
        />
      )}
    </main>
  );
}
