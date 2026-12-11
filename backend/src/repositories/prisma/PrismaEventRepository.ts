import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  IEventRepository,
  UpdateEventInput,
} from '../interfaces/IEventRepository';

export class PrismaEventRepository implements IEventRepository {
  async findById(id: string): Promise<EventRecord | null> {
    return prisma.event.findUnique({ where: { id } });
  }

  async findByCode(eventCode: string): Promise<EventRecord | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  }

  async findAll(): Promise<EventRecord[]> {
    return prisma.event.findMany({
      orderBy: { dateTime: 'asc' },
    });
  }

  async findUpcoming(now = new Date()): Promise<EventRecord[]> {
    return prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
  }

  async search(filters: EventSearchFilters): Promise<EventRecord[]> {
    const where: Prisma.EventWhereInput = {};

    if (filters.name) {
      where.name = { contains: filters.name };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue };
    }
    if (filters.category) {
      where.category = { equals: filters.category };
    }
    if (filters.startDate || filters.endDate) {
      where.dateTime = {
        ...(filters.startDate ? { gte: filters.startDate } : !filters.includePast ? { gt: new Date() } : {}),
        ...(filters.endDate ? { lte: filters.endDate } : {}),
      };
    } else if (!filters.includePast) {
      where.dateTime = { gt: new Date() };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
      };
    }

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  }

  async create(data: CreateEventInput): Promise<EventRecord> {
    return prisma.event.create({
      data: {
        eventCode: data.eventCode,
        name: data.name,
        description: data.description ?? '',
        venue: data.venue,
        category: data.category,
        dateTime: data.dateTime,
        ticketPrice: data.ticketPrice,
        seatsAvailable: data.seatsAvailable,
      },
    });
  }

  async update(id: string, data: UpdateEventInput): Promise<EventRecord> {
    return prisma.event.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  }
}
