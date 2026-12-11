import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/EventService';
import {
  createEventSchema,
  searchEventQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = createEventSchema.parse(req.body);
      const event = await this.eventService.createEvent(dto);
      res.status(201).json(event);
    } catch (err) {
      next(err);
    }
  };

  listUpcoming = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const includePast = req.user?.role === 'admin' && req.query.includePast === 'true';
      const events = await this.eventService.listUpcomingEvents(includePast);
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.eventService.getEventById(String(req.params.id));
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = searchEventQuerySchema.parse(req.query);
      const events = await this.eventService.searchEvents(filters);
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = updateEventSchema.parse(req.body);
      const event = await this.eventService.updateEvent(String(req.params.id), dto);
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  };
}
