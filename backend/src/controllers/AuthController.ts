import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { loginSchema, registerSchema } from '../validators/auth.validator';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = registerSchema.parse(req.body);
      const result = await this.authService.register(dto);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = loginSchema.parse(req.body);
      const result = await this.authService.login(dto);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}
