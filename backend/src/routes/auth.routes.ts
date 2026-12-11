import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { createRateLimiter } from '../middleware/rateLimiter';
import { PrismaUserRepository } from '../repositories/prisma/PrismaUserRepository';
import { AuthService } from '../services/AuthService';

export function createAuthRouter(): Router {
  const router = Router();
  const userRepository = new PrismaUserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);
  const authLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });

  router.post('/register', authLimiter, authController.register);
  router.post('/login', authLimiter, authController.login);

  return router;
}
