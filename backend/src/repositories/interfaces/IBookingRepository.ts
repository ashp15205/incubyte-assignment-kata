import { EventRecord } from './IEventRepository';

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: string;
}

export interface BookingWithEvent extends BookingRecord {
  event: EventRecord;
}

export interface IBookingRepository {
  findByIdWithEvent(id: string): Promise<BookingWithEvent | null>;
  findByUserId(userId: string): Promise<BookingWithEvent[]>;
  countConfirmedTicketsForUserEvent(userId: string, eventId: string): Promise<number>;
  bookTicketsAtomically(
    userId: string,
    eventId: string,
    tickets: number,
    totalPrice: number,
    maxTicketsPerUser: number
  ): Promise<BookingRecord | null>;
  cancelBookingAtomically(
    bookingId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingRecord | null>;
}
