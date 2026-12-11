import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '../src/components/EventCard';
import { EventItem } from '../src/types';

const baseEvent: EventItem = {
  id: 'ev-1',
  eventCode: 'CONF-101',
  name: 'Craftsmanship Summit',
  description: 'A gathering of software craftspeople',
  venue: 'Ahmedabad Hall',
  category: 'conference',
  dateTime: new Date(Date.now() + 86_400_000 * 5).toISOString(),
  ticketPrice: 1000,
  seatsAvailable: 25,
};

describe('EventCard', () => {
  it('renders event info and calls onBook when clicked', async () => {
    const onBook = vi.fn();
    const user = userEvent.setup();

    render(<EventCard event={baseEvent} onBook={onBook} />);

    expect(screen.getByText('Craftsmanship Summit')).toBeInTheDocument();
    expect(screen.getByText('CONF-101')).toBeInTheDocument();
    expect(screen.getByText('25 seats available')).toBeInTheDocument();

    const bookBtn = screen.getByRole('button', { name: 'Book' });
    expect(bookBtn).toBeEnabled();
    await user.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);
    const btn = screen.getByRole('button', { name: 'Sold Out' });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();
    render(<EventCard event={{ ...baseEvent, dateTime: pastIso }} onBook={vi.fn()} />);
    const btn = screen.getByRole('button', { name: 'Started' });
    expect(btn).toBeDisabled();
  });

  it('shows Organizer View badge instead of Book button for admin organizers', () => {
    render(<EventCard event={baseEvent} onBook={vi.fn()} isOrganizer />);
    expect(screen.getByText('Organizer View')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Book' })).not.toBeInTheDocument();
  });
});
