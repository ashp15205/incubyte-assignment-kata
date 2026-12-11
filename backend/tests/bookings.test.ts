import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { createTestUser, futureDate, pastDate } from './helpers';

const app = createApp();

describe('Bookings API (/api/events/:id/book, /add-seats, /api/bookings)', () => {
  async function seedEvent(adminToken: string, overrides: Record<string, unknown> = {}) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-01',
        name: 'Tech Summit',
        venue: 'Main Auditorium',
        category: 'conference',
        dateTime: futureDate(7),
        ticketPrice: 500,
        seatsAvailable: 10,
        ...overrides,
      });
    return res.body;
  }

  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates totalPrice, and decrements seatsAvailable', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken);

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.tickets).toBe(3);
      expect(res.body.totalPrice).toBe(1500);
      expect(res.body.status).toBe('confirmed');
      expect(res.body.bookedAt).toBeTypeOf('string');

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(7);
    });

    it('rejects non-whole or < 1 ticket counts without changing seatsAvailable', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken);

      for (const badTickets of [0, -2, 1.5]) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: badTickets });
        expect(res.status).toBe(400);
      }

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(10);
    });

    it('rejects booking more tickets than seatsAvailable', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 4 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/seat/i);

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(4);
    });

    it('rejects booking a past event', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, {
        eventCode: 'PAST-BOOK',
        dateTime: pastDate(1),
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past|started/i);
    });

    it('preserves totalPrice snapshot even if event ticketPrice changes later', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { ticketPrice: 500, seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(bookRes.status).toBe(201);
      expect(bookRes.body.totalPrice).toBe(1000);

      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 1200 });

      const myBookings = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(myBookings.body[0].totalPrice).toBe(1000);
    });

    it('handles concurrent bookings atomically without overselling seats', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: user1Token } = await createTestUser('user', 'c1');
      const { token: user2Token } = await createTestUser('user', 'c2');
      const event = await seedEvent(adminToken, { seatsAvailable: 6 });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: 4 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user2Token}`)
          .send({ tickets: 4 }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 400]);

      const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(finalEvent?.seatsAvailable).toBe(2);
    });

    it('enforces per-user per-event ticket cap (max 4) across multiple bookings and restores allowance on cancel', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 50 });

      // Single request > 4 is rejected
      const tooMany = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 5 });
      expect(tooMany.status).toBe(400);
      expect(tooMany.body.error).toMatch(/limit|maximum|4/i);

      // Book 2, then 2 (total 4 allowed)
      const first = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(first.status).toBe(201);

      const second = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(second.status).toBe(201);

      // 5th ticket for same user & event is rejected
      const fifth = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(fifth.status).toBe(400);
      expect(fifth.body.error).toMatch(/limit|maximum|4/i);

      // Cancelling the 2-ticket booking restores allowance
      await request(app)
        .post(`/api/bookings/${second.body.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const retry = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(retry.status).toBe(201);
    });

    it('prevents same user from bypassing the 4-ticket cap via concurrent requests', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 20 });

      const [r1, r2] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 3 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 3 }),
      ]);

      expect([r1.status, r2.status].sort()).toEqual([201, 400]);

      const updated = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updated?.seatsAvailable).toBe(17);
    });
  });

  describe('POST /api/events/:id/add-seats (Admin only)', () => {
    it('allows admin to add seats and blocks non-admin', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 10 });

      const forbiddenRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 20 });
      expect(forbiddenRes.status).toBe(403);

      const okRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.seatsAvailable).toBe(60);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('returns only the logged-in user bookings', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: user1Token } = await createTestUser('user', '1');
      const { token: user2Token } = await createTestUser('user', '2');
      const event = await seedEvent(adminToken, { seatsAvailable: 20 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 4 });

      const res1 = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res1.status).toBe(200);
      expect(res1.body).toHaveLength(1);
      expect(res1.body[0].tickets).toBe(2);
      expect(res1.body[0].event.eventCode).toBe('BOOK-01');
    });

    it('allows booking owner to cancel before event starts, restores seats, and blocks double-cancel', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: user1Token } = await createTestUser('user', '1');
      const { token: user2Token } = await createTestUser('user', '2');
      const event = await seedEvent(adminToken, { seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });
      const bookingId = bookRes.body.id;

      // Another user cannot cancel
      const otherCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`);
      expect(otherCancel.status).toBe(403);

      // Owner cancels
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const restoredEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(restoredEvent?.seatsAvailable).toBe(10);

      // Cannot cancel twice
      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(secondCancel.status).toBe(400);
    });

    it('rejects cancellation if event has already started', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      // Simulate event time having passed
      await prisma.event.update({
        where: { id: event.id },
        data: { dateTime: new Date(pastDate(1)) },
      });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.error).toMatch(/started|past/i);
    });

    it('blocks admin from cancelling another user booking and prevents concurrent double-cancel', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');
      const event = await seedEvent(adminToken, { seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });

      const adminCancel = await request(app)
        .post(`/api/bookings/${bookRes.body.id}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminCancel.status).toBe(403);

      const [c1, c2] = await Promise.all([
        request(app)
          .post(`/api/bookings/${bookRes.body.id}/cancel`)
          .set('Authorization', `Bearer ${userToken}`),
        request(app)
          .post(`/api/bookings/${bookRes.body.id}/cancel`)
          .set('Authorization', `Bearer ${userToken}`),
      ]);

      expect([c1.status, c2.status].sort()).toEqual([200, 400]);

      const finalEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(finalEvent?.seatsAvailable).toBe(10);

      const missingCancel = await request(app)
        .post('/api/bookings/non-existent-booking/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(missingCancel.status).toBe(404);
    });
  });
});
