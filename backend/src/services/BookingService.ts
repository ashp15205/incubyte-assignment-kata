import { env } from '../config/env';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors/AppError';
import {
  BookingRecord,
  BookingWithEvent,
  IBookingRepository,
} from '../repositories/interfaces/IBookingRepository';
import { EventRecord, IEventRepository } from '../repositories/interfaces/IEventRepository';

export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingRecord> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('Number of tickets must be a whole number of at least 1');
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.dateTime <= new Date()) {
      throw new ValidationError('Cannot book tickets for an event that has already started or passed');
    }

    if (tickets > event.seatsAvailable) {
      throw new ValidationError(
        `Not enough seats available. Requested ${tickets}, but only ${event.seatsAvailable} left`
      );
    }

    const maxPerUser = env.maxTicketsPerUserPerEvent;
    const alreadyBooked = await this.bookingRepository.countConfirmedTicketsForUserEvent(
      userId,
      eventId
    );
    if (alreadyBooked + tickets > maxPerUser) {
      throw new ValidationError(
        `Maximum ${maxPerUser} tickets allowed per user for an event (you already hold ${alreadyBooked})`
      );
    }

    const totalPrice = Number((event.ticketPrice * tickets).toFixed(2));
    const booking = await this.bookingRepository.bookTicketsAtomically(
      userId,
      eventId,
      tickets,
      totalPrice,
      maxPerUser
    );

    if (!booking) {
      throw new ValidationError(
        'Unable to complete booking: insufficient seats, per-user ticket limit reached, or event has started'
      );
    }

    return booking;
  }

  async addSeats(eventId: string, seats: number): Promise<EventRecord> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('Seats to add must be a whole number of at least 1');
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    return this.eventRepository.addSeats(eventId, seats);
  }

  async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  async cancelBooking(userId: string, bookingId: string): Promise<BookingRecord> {
    const booking = await this.bookingRepository.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }

    if (booking.status === 'cancelled') {
      throw new ValidationError('Booking is already cancelled');
    }

    if (booking.event.dateTime <= new Date()) {
      throw new ValidationError('Cannot cancel booking after the event has started');
    }

    const cancelled = await this.bookingRepository.cancelBookingAtomically(
      booking.id,
      booking.eventId,
      booking.tickets
    );

    if (!cancelled) {
      throw new ValidationError('Booking is already cancelled');
    }

    return cancelled;
  }
}
