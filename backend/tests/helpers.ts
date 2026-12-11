import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../src/config/database';
import { env } from '../src/config/env';

export async function createTestUser(role: 'user' | 'admin' = 'user', emailSuffix = '') {
  const email = `${role}${emailSuffix}@example.com`;
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      name: role === 'admin' ? 'Admin User' : 'Regular User',
      email,
      passwordHash,
      role,
    },
  });

  const token = jwt.sign(
    { userId: user.id, email: user.email, role },
    env.jwtSecret,
    { expiresIn: '1h' }
  );

  return { user, token };
}

export function futureDate(daysFromNow = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

export function pastDate(daysAgo = 2): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}
