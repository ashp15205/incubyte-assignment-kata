import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { authenticate } from '../middleware/auth';
import { PrismaBookingRepository } from '../repositories/prisma/PrismaBookingRepository';
import { PrismaEventRepository } from '../repositories/prisma/PrismaEventRepository';
import { BookingService } from '../services/BookingService';

export function createBookingRouter(): Router {
  const router = Router();
  const bookingRepository = new PrismaBookingRepository();
  const eventRepository = new PrismaEventRepository();
  const bookingService = new BookingService(bookingRepository, eventRepository);
  const bookingController = new BookingController(bookingService);

  router.use(authenticate);

  router.get('/me', bookingController.getMyBookings);
  router.post('/:id/cancel', bookingController.cancel);

  return router;
}
