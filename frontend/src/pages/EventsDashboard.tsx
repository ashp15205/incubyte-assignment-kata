import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { EventItem, EventSearchParams } from '../types';

export function EventsDashboard() {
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
    setToast(`Confirmed ${booking.tickets} ticket(s) — Total ₹${booking.totalPrice}`);
    await loadUpcoming();
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Upcoming Events</h1>
        <p className="mt-1 text-sm text-slate-400">
          Discover concerts, conferences, sports, and theatre near you.
        </p>
      </div>

      <SearchFilterBar onSearch={handleSearch} onReset={loadUpcoming} />

      {toast && (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {toast}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
          <p className="text-base font-medium text-slate-300">No events match your criteria.</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing your filters or check back soon.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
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
