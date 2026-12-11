import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { PrismaUserRepository } from '../repositories/prisma/PrismaUserRepository';
import { AuthService } from '../services/AuthService';

export function createAuthRouter(): Router {
  const router = Router();
  const userRepository = new PrismaUserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  return router;
}
