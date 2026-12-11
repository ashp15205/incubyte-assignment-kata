import { ConflictError, NotFoundError } from '../errors/AppError';
import {
  EventRecord,
  EventSearchFilters,
  IEventRepository,
} from '../repositories/interfaces/IEventRepository';
import { CreateEventDto, UpdateEventDto } from '../validators/event.validator';

export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  async createEvent(dto: CreateEventDto): Promise<EventRecord> {
    const existing = await this.eventRepository.findByCode(dto.eventCode);
    if (existing) {
      throw new ConflictError(`Event code "${dto.eventCode}" already exists`);
    }

    return this.eventRepository.create(dto);
  }

  async listUpcomingEvents(includePast = false): Promise<EventRecord[]> {
    if (includePast) {
      return this.eventRepository.findAll();
    }
    return this.eventRepository.findUpcoming(new Date());
  }

  async getEventById(id: string): Promise<EventRecord> {
    const event = await this.eventRepository.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return event;
  }

  async searchEvents(filters: EventSearchFilters): Promise<EventRecord[]> {
    return this.eventRepository.search(filters);
  }

  async updateEvent(id: string, dto: UpdateEventDto): Promise<EventRecord> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (dto.eventCode && dto.eventCode !== existing.eventCode) {
      const codeOwner = await this.eventRepository.findByCode(dto.eventCode);
      if (codeOwner) {
        throw new ConflictError(`Event code "${dto.eventCode}" already exists`);
      }
    }

    return this.eventRepository.update(id, dto);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    await this.eventRepository.delete(id);
  }
}
