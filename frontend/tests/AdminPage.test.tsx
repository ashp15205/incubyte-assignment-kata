import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import { AdminPage } from '../src/pages/AdminPage';

vi.mock('../src/api/client', () => ({
  api: {
    getUpcomingEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
  },
}));

const sampleEvent = {
  id: 'ev-1',
  eventCode: 'KATA-101',
  name: 'Jaipur Folk Evening',
  description: 'Live folk concert',
  venue: 'Jawahar Kala Kendra, Jaipur',
  category: 'concert',
  dateTime: new Date(Date.now() + 86_400_000 * 5).toISOString(),
  ticketPrice: 1100,
  seatsAvailable: 50,
};

describe('AdminPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders explicit accessible labels for all event form fields', async () => {
    vi.mocked(api.getUpcomingEvents).mockResolvedValue([]);
    render(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByLabelText(/event code/i)).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/event name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/venue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date & time/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ticket price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/seats available/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event description/i)).toBeInTheDocument();
  });

  it('opens confirmation modal with seat preview before adding seats and before deleting', async () => {
    vi.mocked(api.getUpcomingEvents).mockResolvedValue([sampleEvent]);
    vi.mocked(api.addSeats).mockResolvedValue({ ...sampleEvent, seatsAvailable: 60 });
    vi.mocked(api.deleteEvent).mockResolvedValue({ message: 'Deleted' });
    const user = userEvent.setup();

    render(<AdminPage />);
    await waitFor(() => {
      expect(screen.getByText('Jaipur Folk Evening')).toBeInTheDocument();
    });

    // Clicking +10 opens confirmation modal with Current (50), Adding (+10), New Total (60)
    await user.click(screen.getByRole('button', { name: '+10' }));
    expect(screen.getByRole('dialog', { name: /confirm seat allocation/i })).toBeInTheDocument();
    expect(screen.getByText('60')).toBeInTheDocument();
    expect(api.addSeats).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirm add seats/i }));
    expect(api.addSeats).toHaveBeenCalledWith('ev-1', 10);

    // Clicking Delete opens confirmation modal
    await user.click(screen.getByRole('button', { name: /delete jaipur folk evening/i }));
    expect(screen.getByRole('dialog', { name: /confirm event deletion/i })).toBeInTheDocument();
    expect(api.deleteEvent).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirm delete/i }));
    expect(api.deleteEvent).toHaveBeenCalledWith('ev-1');
  });
});
