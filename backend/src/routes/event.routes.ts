import { Router } from 'express';
import { EventController } from '../controllers/EventController';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import { PrismaEventRepository } from '../repositories/prisma/PrismaEventRepository';
import { EventService } from '../services/EventService';

export function createEventRouter(): Router {
  const router = Router();
  const eventRepository = new PrismaEventRepository();
  const eventService = new EventService(eventRepository);
  const eventController = new EventController(eventService);

  router.use(authenticate);

  router.get('/', eventController.listUpcoming);
  router.get('/search', eventController.search);
  router.post('/', authorizeAdmin, eventController.create);
  router.put('/:id', authorizeAdmin, eventController.update);
  router.delete('/:id', authorizeAdmin, eventController.remove);

  return router;
}
