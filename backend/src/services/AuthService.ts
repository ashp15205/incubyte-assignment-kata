import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ConflictError, UnauthorizedError } from '../errors/AppError';
import { IUserRepository, UserRecord } from '../repositories/interfaces/IUserRepository';
import { LoginDto, RegisterDto } from '../validators/auth.validator';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(input: RegisterDto): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await this.userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'user',
    });

    return this.buildAuthResult(created);
  }

  async login(input: LoginDto): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.buildAuthResult(user);
  }

  private buildAuthResult(user: UserRecord): AuthResult {
    const role = user.role === 'admin' ? 'admin' : 'user';
    const token = jwt.sign(
      { userId: user.id, email: user.email, role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        createdAt: user.createdAt,
      },
    };
  }
}
