import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookingModal } from '../src/components/BookingModal';
import { EventItem } from '../src/types';

const sampleEvent: EventItem = {
  id: 'ev-2',
  eventCode: 'CONC-99',
  name: 'Indie Night',
  description: '',
  venue: 'Pune Lawns',
  category: 'concert',
  dateTime: new Date(Date.now() + 86_400_000 * 3).toISOString(),
  ticketPrice: 500,
  seatsAvailable: 10,
};

describe('BookingModal', () => {
  it('updates total price and submits selected ticket count', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<BookingModal event={sampleEvent} onClose={onClose} onConfirm={onConfirm} />);

    const input = screen.getByLabelText(/number of tickets/i);
    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText('₹1,500')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith('ev-2', 3);
  });

  it('shows validation error when requested tickets exceed available seats or are invalid', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<BookingModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    const input = screen.getByLabelText(/number of tickets/i);
    await user.clear(input);
    await user.type(input, '15');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByText(/only 10 seats available/i)).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, '0');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByText(/whole number of at least 1/i)).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, '5');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByText(/maximum 4 tickets allowed/i)).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('supports + and - stepper buttons bounded by available seats', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<BookingModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(3);

    await user.click(screen.getByRole('button', { name: /decrease tickets/i }));
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(2);
  });
});
