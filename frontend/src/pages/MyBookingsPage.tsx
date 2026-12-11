import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Calendar, Check, Copy, MapPin, QrCode, Ticket, X } from 'lucide-react';
import { api } from '../api/client';
import { TicketPassModal } from '../components/TicketPassModal';
import { useAuth } from '../context/AuthContext';
import { BookingItem } from '../types';

export function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [pendingCancelBooking, setPendingCancelBooking] = useState<BookingItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const confirmCancel = async () => {
    if (!pendingCancelBooking) return;
    const bookingId = pendingCancelBooking.id;
    setCancellingId(bookingId);
    setError(null);
    try {
      await api.cancelBooking(bookingId);
      setPendingCancelBooking(null);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed');
    } finally {
      setCancellingId(null);
    }
  };

  const handleCopyPass = async (bookingId: string) => {
    const passCode = `KT-${bookingId.slice(0, 8).toUpperCase()}`;
    await navigator.clipboard?.writeText(passCode).catch(() => {});
    setCopiedId(bookingId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const activeSpend = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const visibleBookings =
    statusFilter === 'all' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <main className="mx-auto min-h-[calc(100vh-110px)] max-w-[1240px] border-x border-zinc-200 bg-white px-4 py-8 sm:px-8">
      <div className="bg-dot-cobalt mb-6 rounded-3xl border border-zinc-200 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600">
              M-TICKET PASSES · मेरी बुकिंग
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-zinc-950 sm:text-3xl">
              My Bookings
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Click any booking to open your M-Ticket pass &amp; QR code, or cancel before showtime.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
              <p className="font-mono text-[10px] uppercase text-zinc-500">Confirmed</p>
              <p className="font-display text-xl font-bold text-blue-600">{confirmedCount}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
              <p className="font-mono text-[10px] uppercase text-zinc-500">Cancelled</p>
              <p className="font-display text-xl font-bold text-rose-600">{cancelledCount}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
              <p className="font-mono text-[10px] uppercase text-zinc-500">Active ₹</p>
              <p className="font-display text-xl font-bold text-zinc-950">
                ₹{activeSpend.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {(['all', 'confirmed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? 'border-zinc-950 bg-blue-600 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-blue-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100"
            />
          ))}
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-zinc-400" />
          <p className="mt-3 text-base font-bold text-zinc-900">No bookings yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Browse upcoming events and reserve your seats.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime) <= new Date();
            const canCancel = booking.status === 'confirmed' && !eventStarted;
            const passCode = `KT-${booking.id.slice(0, 8).toUpperCase()}`;

            return (
              <article
                key={booking.id}
                onClick={() => setSelectedBooking(booking)}
                className="flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[3px_3px_0px_0px_rgba(9,9,11,0.04)] transition hover:border-zinc-950 hover:shadow-[4px_4px_0px_0px_#2563EB] sm:flex-row"
              >
                <div className="flex-1 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                        booking.status === 'confirmed'
                          ? 'border-emerald-200 bg-blue-50 text-blue-600'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600">
                      {booking.event.eventCode}
                    </span>
                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleCopyPass(booking.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-600 hover:border-blue-600"
                      >
                        <QrCode className="h-3 w-3" />
                        <span>{passCode}</span>
                        {copiedId === booking.id ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <Copy className="h-3 w-3 text-blue-600" />
                        )}
                      </button>
                    )}
                  </div>

                  <h2 className="mt-2.5 font-display text-lg font-bold text-zinc-950">
                    {booking.event.name}
                  </h2>

                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-zinc-600">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {new Date(booking.event.dateTime).toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <MapPin className="h-4 w-4 text-blue-600" />
                      {booking.event.venue}
                    </span>
                  </div>

                  <p className="mt-2.5 font-mono text-[11px] text-zinc-400">
                    Booked at {new Date(booking.bookedAt).toLocaleString()}
                  </p>
                </div>

                {/* Perforated Ticket Stub */}
                <div className="flex items-center justify-between gap-4 border-t border-dashed border-zinc-200 bg-blue-50/40 p-5 sm:w-60 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs text-zinc-600">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="font-display text-2xl font-bold text-zinc-950">
                      ₹{booking.totalPrice.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBooking(booking);
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:border-blue-600 hover:text-blue-600"
                    >
                      View Pass
                    </button>
                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingCancelBooking(booking);
                        }}
                        className="rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedBooking && (
        <TicketPassModal
          booking={selectedBooking}
          attendeeName={user?.name}
          onClose={() => setSelectedBooking(null)}
        />
      )}

      {/* Cancel Booking Confirmation Modal */}
      {pendingCancelBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Booking Cancellation"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-zinc-950 bg-white p-6 shadow-[8px_8px_0px_0px_#E11D48]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-950">
                    Cancel This Booking?
                  </h3>
                  <p className="font-mono text-xs text-zinc-500">
                    KT-{pendingCancelBooking.id.slice(0, 8).toUpperCase()} ·{' '}
                    {pendingCancelBooking.event.eventCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close cancel modal"
                onClick={() => setPendingCancelBooking(null)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-zinc-700">
              You are about to cancel{' '}
              <strong className="text-zinc-950">
                {pendingCancelBooking.tickets}{' '}
                {pendingCancelBooking.tickets === 1 ? 'ticket' : 'tickets'}
              </strong>{' '}
              for <strong className="text-zinc-950">{pendingCancelBooking.event.name}</strong>.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs">
              <span className="text-zinc-600">Seats released &amp; pass total</span>
              <span className="font-display text-base font-bold text-zinc-950">
                {pendingCancelBooking.tickets} seats • ₹
                {pendingCancelBooking.totalPrice.toLocaleString()}
              </span>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingCancelBooking(null)}
                className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
              >
                Keep Pass
              </button>
              <button
                type="button"
                disabled={cancellingId === pendingCancelBooking.id}
                onClick={() => void confirmCancel()}
                className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {cancellingId === pendingCancelBooking.id
                  ? 'Cancelling...'
                  : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
