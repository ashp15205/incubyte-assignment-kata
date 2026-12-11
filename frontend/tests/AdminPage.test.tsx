import { render, screen, waitFor } from '@testing-library/react';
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

describe('AdminPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.getUpcomingEvents).mockResolvedValue([]);
  });

  it('renders explicit accessible labels for all event form fields', async () => {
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
});
