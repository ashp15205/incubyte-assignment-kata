import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { EventController } from '../controllers/EventController';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import { createRateLimiter } from '../middleware/rateLimiter';
import { PrismaBookingRepository } from '../repositories/prisma/PrismaBookingRepository';
import { PrismaEventRepository } from '../repositories/prisma/PrismaEventRepository';
import { BookingService } from '../services/BookingService';
import { EventService } from '../services/EventService';

export function createEventRouter(): Router {
  const router = Router();
  const eventRepository = new PrismaEventRepository();
  const bookingRepository = new PrismaBookingRepository();
  const eventService = new EventService(eventRepository);
  const bookingService = new BookingService(bookingRepository, eventRepository);
  const eventController = new EventController(eventService);
  const bookingController = new BookingController(bookingService);
  const bookingLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });

  router.use(authenticate);

  router.get('/', eventController.listUpcoming);
  router.get('/search', eventController.search);
  router.get('/:id', eventController.getById);
  router.post('/', authorizeAdmin, eventController.create);
  router.put('/:id', authorizeAdmin, eventController.update);
  router.delete('/:id', authorizeAdmin, eventController.remove);
  router.post('/:id/book', bookingLimiter, bookingController.book);
  router.post('/:id/add-seats', authorizeAdmin, bookingController.addSeats);

  return router;
}
