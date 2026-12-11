import { describe, expect, it, vi } from 'vitest';
import { createRateLimiter } from '../src/middleware/rateLimiter';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../src/errors/AppError';
import {
  BookingRecord,
  BookingWithEvent,
  IBookingRepository,
} from '../src/repositories/interfaces/IBookingRepository';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  IEventRepository,
  UpdateEventInput,
} from '../src/repositories/interfaces/IEventRepository';
import { BookingService } from '../src/services/BookingService';
import { EventService } from '../src/services/EventService';

class InMemoryEventRepository implements IEventRepository {
  public events: EventRecord[] = [];

  async findById(id: string): Promise<EventRecord | null> {
    return this.events.find((e) => e.id === id) ?? null;
  }

  async findByCode(eventCode: string): Promise<EventRecord | null> {
    return this.events.find((e) => e.eventCode === eventCode) ?? null;
  }

  async findAll(): Promise<EventRecord[]> {
    return this.events;
  }

  async findUpcoming(now = new Date()): Promise<EventRecord[]> {
    return this.events.filter((e) => e.dateTime > now);
  }

  async search(_filters: EventSearchFilters): Promise<EventRecord[]> {
    return this.events;
  }

  async create(data: CreateEventInput): Promise<EventRecord> {
    const record: EventRecord = {
      id: `ev-${this.events.length + 1}`,
      eventCode: data.eventCode,
      name: data.name,
      description: data.description ?? '',
      venue: data.venue,
      category: data.category,
      dateTime: data.dateTime,
      ticketPrice: data.ticketPrice,
      seatsAvailable: data.seatsAvailable,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.events.push(record);
    return record;
  }

  async update(id: string, data: UpdateEventInput): Promise<EventRecord> {
    const ev = await this.findById(id);
    if (!ev) throw new Error('Not found');
    Object.assign(ev, data, { updatedAt: new Date() });
    return ev;
  }

  async delete(id: string): Promise<void> {
    this.events = this.events.filter((e) => e.id !== id);
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    const ev = await this.findById(id);
    if (!ev) throw new Error('Not found');
    ev.seatsAvailable += seats;
    return ev;
  }
}

class InMemoryBookingRepository implements IBookingRepository {
  public bookings: BookingRecord[] = [];

  constructor(private readonly eventRepo: InMemoryEventRepository) {}

  async findByIdWithEvent(id: string): Promise<BookingWithEvent | null> {
    const booking = this.bookings.find((b) => b.id === id);
    if (!booking) return null;
    const event = await this.eventRepo.findById(booking.eventId);
    if (!event) return null;
    return { ...booking, event };
  }

  async findByUserId(userId: string): Promise<BookingWithEvent[]> {
    const results: BookingWithEvent[] = [];
    for (const b of this.bookings.filter((x) => x.userId === userId)) {
      const event = await this.eventRepo.findById(b.eventId);
      if (event) results.push({ ...b, event });
    }
    return results;
  }

  async countConfirmedTicketsForUserEvent(userId: string, eventId: string): Promise<number> {
    return this.bookings
      .filter((b) => b.userId === userId && b.eventId === eventId && b.status === 'confirmed')
      .reduce((sum, b) => sum + b.tickets, 0);
  }

  async bookTicketsAtomically(
    userId: string,
    eventId: string,
    tickets: number,
    totalPrice: number,
    maxTicketsPerUser: number
  ): Promise<BookingRecord | null> {
    const already = await this.countConfirmedTicketsForUserEvent(userId, eventId);
    const ev = await this.eventRepo.findById(eventId);
    if (!ev || already + tickets > maxTicketsPerUser || ev.seatsAvailable < tickets || ev.dateTime <= new Date()) {
      return null;
    }
    ev.seatsAvailable -= tickets;
    const record: BookingRecord = {
      id: `bk-${this.bookings.length + 1}`,
      userId,
      eventId,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    };
    this.bookings.push(record);
    return record;
  }

  async cancelBookingAtomically(
    bookingId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingRecord | null> {
    const booking = this.bookings.find((b) => b.id === bookingId && b.status === 'confirmed');
    if (!booking) return null;
    booking.status = 'cancelled';
    const ev = await this.eventRepo.findById(eventId);
    if (ev) ev.seatsAvailable += tickets;
    return booking;
  }
}

describe('Service Unit Tests (SOLID DIP/LSP with In-Memory Fakes)', () => {
  it('EventService enforces unique eventCode and NotFoundError', async () => {
    const repo = new InMemoryEventRepository();
    const service = new EventService(repo);

    await service.createEvent({
      eventCode: 'UNIT-1',
      name: 'Unit Event',
      description: '',
      venue: 'Lab',
      category: 'conference',
      dateTime: new Date(Date.now() + 86_400_000),
      ticketPrice: 100,
      seatsAvailable: 10,
    });

    await expect(
      service.createEvent({
        eventCode: 'UNIT-1',
        name: 'Dup Event',
        description: '',
        venue: 'Lab',
        category: 'conference',
        dateTime: new Date(Date.now() + 86_400_000),
        ticketPrice: 100,
        seatsAvailable: 10,
      })
    ).rejects.toThrow(ConflictError);

    await expect(service.deleteEvent('missing')).rejects.toThrow(NotFoundError);
  });

  it('BookingService validates ticket count, ownership, and seat inventory', async () => {
    const eventRepo = new InMemoryEventRepository();
    const bookingRepo = new InMemoryBookingRepository(eventRepo);
    const service = new BookingService(bookingRepo, eventRepo);

    const ev = await eventRepo.create({
      eventCode: 'BK-UNIT',
      name: 'Workshop',
      venue: 'Room 1',
      category: 'conference',
      dateTime: new Date(Date.now() + 86_400_000),
      ticketPrice: 250,
      seatsAvailable: 5,
    });

    await expect(service.bookTickets('u1', ev.id, 0)).rejects.toThrow(ValidationError);
    await expect(service.bookTickets('u1', ev.id, 5)).rejects.toThrow(ValidationError);
    await expect(service.bookTickets('u1', 'missing', 1)).rejects.toThrow(NotFoundError);
    await expect(service.addSeats(ev.id, 0)).rejects.toThrow(ValidationError);
    await expect(service.addSeats('missing', 5)).rejects.toThrow(NotFoundError);

    const booking = await service.bookTickets('u1', ev.id, 2);
    expect(booking.totalPrice).toBe(500);
    expect(ev.seatsAvailable).toBe(3);

    await expect(service.cancelBooking('u2', booking.id)).rejects.toThrow(ForbiddenError);

    const cancelled = await service.cancelBooking('u1', booking.id);
    expect(cancelled.status).toBe('cancelled');
    expect(ev.seatsAvailable).toBe(5);
  });

  it('createRateLimiter allows requests up to maxRequests and returns 429 afterwards', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2, skipInTest: false });
    const req = { ip: '127.0.0.1' } as never;
    const status = vi.fn().mockReturnThis();
    const json = vi.fn();
    const res = { status, json } as never;
    const next = vi.fn();

    limiter(req, res, next);
    limiter(req, res, next);
    expect(next).toHaveBeenCalledTimes(2);

    limiter(req, res, next);
    expect(status).toHaveBeenCalledWith(429);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringMatching(/too many requests/i) })
    );
  });
});
