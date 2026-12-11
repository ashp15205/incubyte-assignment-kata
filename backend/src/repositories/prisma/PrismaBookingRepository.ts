import { prisma } from '../../config/database';
import {
  BookingRecord,
  BookingWithEvent,
  IBookingRepository,
} from '../interfaces/IBookingRepository';

export class PrismaBookingRepository implements IBookingRepository {
  async findByIdWithEvent(id: string): Promise<BookingWithEvent | null> {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
  }

  async findByUserId(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  /**
   * Atomically decrements event seats only if enough seats remain and the event
   * has not started yet, then inserts the booking record inside the same transaction.
   */
  async bookTicketsAtomically(
    userId: string,
    eventId: string,
    tickets: number,
    totalPrice: number
  ): Promise<BookingRecord | null> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          dateTime: { gt: new Date() },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (updated.count === 0) {
        return null;
      }

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: 'confirmed',
        },
      });
    });
  }

  /**
   * Atomically marks a confirmed booking as cancelled and restores its tickets
   * to the event's available seats, preventing double-cancellation races.
   */
  async cancelBookingAtomically(
    bookingId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingRecord | null> {
    return prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: 'confirmed',
        },
        data: {
          status: 'cancelled',
        },
      });

      if (updatedBooking.count === 0) {
        return null;
      }

      await tx.event.update({
        where: { id: eventId },
        data: {
          seatsAvailable: { increment: tickets },
        },
      });

      return tx.booking.findUnique({ where: { id: bookingId } });
    });
  }
}
