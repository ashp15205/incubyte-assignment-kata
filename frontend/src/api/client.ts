import { AuthResponse, BookingItem, EventItem, EventSearchParams } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getUpcomingEvents: (includePast = false) =>
    request<EventItem[]>(includePast ? '/events?includePast=true' : '/events'),

  getEventById: (id: string) => request<EventItem>(`/events/${id}`),

  searchEvents: (params: EventSearchParams) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== '') {
        query.set(key, String(val));
      }
    });
    const qs = query.toString();
    return request<EventItem[]>(qs ? `/events/search?${qs}` : '/events');
  },

  createEvent: (payload: Omit<EventItem, 'id'>) =>
    request<EventItem>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateEvent: (id: string, payload: Partial<Omit<EventItem, 'id'>>) =>
    request<EventItem>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteEvent: (id: string) =>
    request<{ message: string }>(`/events/${id}`, {
      method: 'DELETE',
    }),

  addSeats: (id: string, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    }),

  bookTickets: (eventId: string, tickets: number) =>
    request<BookingItem>(`/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),

  getMyBookings: () => request<BookingItem[]>('/bookings/me'),

  cancelBooking: (bookingId: string) =>
    request<BookingItem>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    }),
};
