import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { EventItem } from '../types';

interface EventFormState {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

const emptyForm: EventFormState = {
  eventCode: '',
  name: '',
  description: '',
  venue: '',
  category: 'conference',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
};

function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [includePast, setIncludePast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatAdditions, setSeatAdditions] = useState<Record<string, string>>({});
  const [pendingSeatAction, setPendingSeatAction] = useState<{
    event: EventItem;
    seats: number;
  } | null>(null);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState<EventItem | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getUpcomingEvents(includePast);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [includePast]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const payload = {
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name,
      description: form.description,
      venue: form.venue,
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editingId) {
        await api.updateEvent(editingId, payload);
        setMessage(`Updated "${payload.name}" (${payload.eventCode}) successfully.`);
      } else {
        await api.createEvent(payload);
        setMessage(`Published "${payload.name}" (${payload.eventCode}) successfully.`);
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  const startEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({
      eventCode: ev.eventCode,
      name: ev.name,
      description: ev.description,
      venue: ev.venue,
      category: ev.category,
      dateTime: toDateTimeLocal(ev.dateTime),
      ticketPrice: String(ev.ticketPrice),
      seatsAvailable: String(ev.seatsAvailable),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const requestAddSeats = (ev: EventItem, explicitSeats?: number) => {
    const seats = explicitSeats ?? Number(seatAdditions[ev.id] || 0);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of seats (>= 1)');
      return;
    }
    setError(null);
    setPendingSeatAction({ event: ev, seats });
  };

  const confirmAddSeats = async () => {
    if (!pendingSeatAction) return;
    setSubmittingAction(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await api.addSeats(pendingSeatAction.event.id, pendingSeatAction.seats);
      setSeatAdditions((prev) => ({ ...prev, [pendingSeatAction.event.id]: '' }));
      setMessage(
        `Added ${pendingSeatAction.seats} seats to "${updated.name}" (Total now: ${updated.seatsAvailable}).`
      );
      setPendingSeatAction(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    } finally {
      setSubmittingAction(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeleteEvent) return;
    setSubmittingAction(true);
    setError(null);
    setMessage(null);
    try {
      await api.deleteEvent(pendingDeleteEvent.id);
      setMessage(`Deleted "${pendingDeleteEvent.name}" (${pendingDeleteEvent.eventCode}).`);
      if (editingId === pendingDeleteEvent.id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      setPendingDeleteEvent(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSubmittingAction(false);
    }
  };

  const totalSeats = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);
  const soldOutCount = events.filter((ev) => ev.seatsAvailable === 0).length;

  const labelClass =
    'mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-600';
  const inputClass =
    'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder-zinc-400 focus:border-blue-600 focus:outline-none';

  return (
    <main className="mx-auto min-h-[calc(100vh-110px)] max-w-[1240px] border-x border-zinc-200 bg-white px-4 py-8 sm:px-8">
      <div className="bg-dot-cobalt mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 p-6 sm:flex-row sm:items-end sm:p-8">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            ORGANIZER CONSOLE · प्रबंधन कक्ष
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-zinc-950 sm:text-3xl">
            Event &amp; Inventory Control
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Create, update, delete events, and confirm seat inventory allocations.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
            <p className="font-mono text-[10px] uppercase text-zinc-500">Events</p>
            <p className="font-display text-xl font-bold text-zinc-950">{events.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
            <p className="font-mono text-[10px] uppercase text-zinc-500">Seats</p>
            <p className="font-display text-xl font-bold text-blue-600">{totalSeats}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 shadow-sm">
            <p className="font-mono text-[10px] uppercase text-zinc-500">Sold Out</p>
            <p className="font-display text-xl font-bold text-rose-600">{soldOutCount}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-[3px_3px_0px_0px_rgba(9,9,11,0.04)]"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-950">
              {editingId ? `Edit Event · ${form.name || 'Updating'}` : 'Add New Event · नया कार्यक्रम जोड़ें'}
            </h2>
            <p className="text-xs text-zinc-500">
              {editingId
                ? 'Update event details below and click Save Changes.'
                : 'Fill in all required event fields to publish an upcoming show.'}
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-0.5 font-mono text-[11px] font-bold ${
              editingId
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-blue-200 bg-blue-50 text-blue-700'
            }`}
          >
            {editingId ? 'Editing Mode' : 'New Listing'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="event-code" className={labelClass}>
              Event Code *
            </label>
            <input
              id="event-code"
              required
              placeholder="e.g. KATA-2027"
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              className={`${inputClass} font-mono uppercase`}
            />
          </div>

          <div>
            <label htmlFor="event-name" className={labelClass}>
              Event Name *
            </label>
            <input
              id="event-name"
              required
              placeholder="e.g. Jaipur Folk & Sufi Session"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="event-venue" className={labelClass}>
              Venue &amp; City *
            </label>
            <input
              id="event-venue"
              required
              placeholder="e.g. Jawahar Kala Kendra, Jaipur"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="event-category" className={labelClass}>
              Category *
            </label>
            <select
              id="event-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option value="conference">Conference</option>
              <option value="concert">Concert</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label htmlFor="event-datetime" className={labelClass}>
              Date &amp; Time *
            </label>
            <input
              id="event-datetime"
              required
              type="datetime-local"
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="event-price" className={labelClass}>
                Ticket Price (₹) *
              </label>
              <input
                id="event-price"
                required
                type="number"
                min={0}
                placeholder="1100"
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="event-seats" className={labelClass}>
                Seats Available *
              </label>
              <input
                id="event-seats"
                required
                type="number"
                min={0}
                placeholder="100"
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="event-description" className={labelClass}>
            Event Description (Optional)
          </label>
          <textarea
            id="event-description"
            rows={2}
            placeholder="Describe the artists, speakers, or match details..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-950 bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_0px_#09090B] transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            {editingId ? 'Save Changes' : 'Create Event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-zinc-950">
          Managed Events ({events.length})
        </h2>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600">
          <input
            type="checkbox"
            checked={includePast}
            onChange={(e) => setIncludePast(e.target.checked)}
            className="rounded border-zinc-300 text-blue-600 focus:ring-blue-600"
          />
          Include past events
        </label>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
          No events found. Create your first event above.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => {
            const isPast = new Date(ev.dateTime) <= new Date();
            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-950 lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-zinc-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-600">
                      {ev.eventCode}
                    </span>
                    <span className="text-xs font-medium capitalize text-zinc-500">
                      • {ev.category}
                    </span>
                    {isPast && (
                      <span className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-700">
                        Past
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display font-bold text-zinc-950">{ev.name}</h3>
                  <p className="text-sm text-zinc-600">
                    {ev.venue} • {new Date(ev.dateTime).toLocaleString()} • ₹{ev.ticketPrice} •{' '}
                    <strong className="text-zinc-950">{ev.seatsAvailable} seats left</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1">
                    <span className="pl-2 font-mono text-[10px] font-bold uppercase text-zinc-500">
                      Add Seats:
                    </span>
                    {[10, 25].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => requestAddSeats(ev, preset)}
                        className="rounded-lg border border-zinc-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-600 hover:bg-blue-600 hover:text-white"
                      >
                        +{preset}
                      </button>
                    ))}
                    <input
                      aria-label={`Custom seats to add for ${ev.name}`}
                      type="number"
                      min={1}
                      placeholder="Qty"
                      value={seatAdditions[ev.id] || ''}
                      onChange={(e) =>
                        setSeatAdditions((prev) => ({ ...prev, [ev.id]: e.target.value }))
                      }
                      className="w-16 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-center text-xs text-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={() => requestAddSeats(ev)}
                      className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEdit(ev)}
                    aria-label={`Edit ${ev.name}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:border-zinc-950"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setPendingDeleteEvent(ev)}
                    aria-label={`Delete ${ev.name}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Seats Confirmation Modal */}
      {pendingSeatAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Seat Allocation"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-zinc-950 bg-white p-6 shadow-[8px_8px_0px_0px_#2563EB]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Users className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-950">
                    Confirm Seat Allocation
                  </h3>
                  <p className="font-mono text-xs text-zinc-500">
                    {pendingSeatAction.event.eventCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close seat modal"
                onClick={() => setPendingSeatAction(null)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-zinc-700">
              Add seats to <strong className="text-zinc-950">{pendingSeatAction.event.name}</strong>?
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-center">
              <div>
                <p className="font-mono text-[10px] uppercase text-zinc-500">Current</p>
                <p className="font-display text-xl font-bold text-zinc-900">
                  {pendingSeatAction.event.seatsAvailable}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-blue-600">Adding</p>
                <p className="font-display text-xl font-bold text-blue-600">
                  +{pendingSeatAction.seats}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-emerald-700">New Total</p>
                <p className="font-display text-xl font-bold text-emerald-700">
                  {pendingSeatAction.event.seatsAvailable + pendingSeatAction.seats}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingSeatAction(null)}
                className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={() => void confirmAddSeats()}
                className="rounded-xl border border-zinc-950 bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submittingAction ? 'Updating...' : 'Confirm Add Seats'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Event Confirmation Modal */}
      {pendingDeleteEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Event Deletion"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-zinc-950 bg-white p-6 shadow-[8px_8px_0px_0px_#E11D48]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-950">Delete Event?</h3>
                  <p className="font-mono text-xs text-zinc-500">{pendingDeleteEvent.eventCode}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close delete modal"
                onClick={() => setPendingDeleteEvent(null)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-zinc-700">
              You are about to permanently delete{' '}
              <strong className="text-zinc-950">{pendingDeleteEvent.name}</strong>. All associated
              booking records for this event will also be removed.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteEvent(null)}
                className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-950"
              >
                Keep Event
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={() => void confirmDelete()}
                className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {submittingAction ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
