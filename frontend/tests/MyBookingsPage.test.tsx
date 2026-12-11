import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import { AuthProvider } from '../src/context/AuthContext';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import { BookingItem } from '../src/types';

vi.mock('../src/api/client', () => ({
  api: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const futureIso = new Date(Date.now() + 86_400_000 * 5).toISOString();
const pastIso = new Date(Date.now() - 86_400_000).toISOString();

const mockBookings: BookingItem[] = [
  {
    id: 'bk-1',
    userId: 'u-1',
    eventId: 'ev-1',
    tickets: 2,
    totalPrice: 1000,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-1',
      eventCode: 'UP-01',
      name: 'Upcoming Concert',
      description: '',
      venue: 'Pune',
      category: 'concert',
      dateTime: futureIso,
      ticketPrice: 500,
      seatsAvailable: 20,
    },
  },
  {
    id: 'bk-2',
    userId: 'u-1',
    eventId: 'ev-2',
    tickets: 1,
    totalPrice: 400,
    bookedAt: new Date().toISOString(),
    status: 'cancelled',
    event: {
      id: 'ev-2',
      eventCode: 'CAN-02',
      name: 'Cancelled Show',
      description: '',
      venue: 'Mumbai',
      category: 'theatre',
      dateTime: futureIso,
      ticketPrice: 400,
      seatsAvailable: 10,
    },
  },
  {
    id: 'bk-3',
    userId: 'u-1',
    eventId: 'ev-3',
    tickets: 1,
    totalPrice: 300,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-3',
      eventCode: 'PAST-03',
      name: 'Past Event',
      description: '',
      venue: 'Delhi',
      category: 'sports',
      dateTime: pastIso,
      ticketPrice: 300,
      seatsAvailable: 10,
    },
  },
];

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows Cancel button only for confirmed upcoming bookings and triggers cancelBooking', async () => {
    vi.mocked(api.getMyBookings).mockResolvedValue(mockBookings);
    vi.mocked(api.cancelBooking).mockResolvedValue({ ...mockBookings[0], status: 'cancelled' });

    const user = userEvent.setup();
    render(
      <AuthProvider>
        <MyBookingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Upcoming Concert')).toBeInTheDocument();
    });

    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();
    expect(screen.getByText('Past Event')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(screen.getByRole('dialog', { name: /confirm booking cancellation/i })).toBeInTheDocument();
    expect(api.cancelBooking).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirm cancellation/i }));
    expect(api.cancelBooking).toHaveBeenCalledWith('bk-1');
  });

  it('filters bookings by Confirmed and Cancelled tabs and opens M-Ticket Pass modal', async () => {
    vi.mocked(api.getMyBookings).mockResolvedValue(mockBookings);
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <MyBookingsPage />
      </AuthProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('Upcoming Concert')).toBeInTheDocument();
    });

    // Click View Pass to open M-Ticket Pass Modal with real QR SVG & pass code
    await user.click(screen.getAllByRole('button', { name: /view pass/i })[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const qrWrapper = screen.getByLabelText(/qr verification matrix/i);
    expect(qrWrapper.querySelector('svg')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /done/i }));

    await user.click(screen.getByRole('button', { name: 'cancelled' }));
    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();
    expect(screen.queryByText('Upcoming Concert')).not.toBeInTheDocument();
  });
});
