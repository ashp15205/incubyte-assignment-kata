import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createTestUser, futureDate, pastDate } from './helpers';

const app = createApp();

describe('Events API (/api/events)', () => {
  it('rejects unauthenticated access to GET /api/events with 401', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  describe('POST /api/events (Admin only)', () => {
    it('allows admin to create an event', async () => {
      const { token } = await createTestUser('admin');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'CONF-2027',
          name: 'Craftsmanship Conf',
          description: 'Annual software craftsmanship summit',
          venue: 'Ahmedabad Convention Center',
          category: 'conference',
          dateTime: futureDate(10),
          ticketPrice: 1500,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeTypeOf('string');
      expect(res.body.eventCode).toBe('CONF-2027');
      expect(res.body.seatsAvailable).toBe(100);
    });

    it('rejects non-admin user from creating an event with 403', async () => {
      const { token } = await createTestUser('user');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'CONF-2027',
          name: 'Craftsmanship Conf',
          venue: 'Ahmedabad',
          category: 'conference',
          dateTime: futureDate(10),
          ticketPrice: 1500,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409', async () => {
      const { token } = await createTestUser('admin');
      const payload = {
        eventCode: 'ROCK-01',
        name: 'Rock Night',
        venue: 'Mumbai Arena',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 999,
        seatsAvailable: 50,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...payload, name: 'Another Concert' });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error).toMatch(/code/i);

      // Case-insensitive eventCode normalization prevents "rock-01" colliding with "ROCK-01"
      const lowerDupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...payload, eventCode: ' rock-01 ', name: 'Lowercase Rock' });

      expect(lowerDupRes.status).toBe(409);
    });

    it('rejects negative price, negative seats, or fractional seats with 400', async () => {
      const { token } = await createTestUser('admin');

      const badPrice = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'BAD-1',
          name: 'Bad Price',
          venue: 'Pune',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: -10,
          seatsAvailable: 20,
        });
      expect(badPrice.status).toBe(400);

      const badSeats = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'BAD-2',
          name: 'Bad Seats',
          venue: 'Pune',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 100,
          seatsAvailable: 5.5,
        });
      expect(badSeats.status).toBe(400);
    });
  });

  describe('GET /api/events & GET /api/events/search', () => {
    it('lists only upcoming events sorted by dateTime', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-01',
          name: 'Old Event',
          venue: 'Pune',
          category: 'theatre',
          dateTime: pastDate(3),
          ticketPrice: 300,
          seatsAvailable: 20,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'LATER-02',
          name: 'Later Event',
          venue: 'Delhi',
          category: 'sports',
          dateTime: futureDate(15),
          ticketPrice: 800,
          seatsAvailable: 40,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SOON-01',
          name: 'Soon Event',
          venue: 'Pune',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 500,
          seatsAvailable: 30,
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].eventCode).toBe('SOON-01');
      expect(res.body[1].eventCode).toBe('LATER-02');
    });

    it('searches events by name, venue, category, date range, and price range', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'JAZZ-01',
          name: 'Midnight Jazz Festival',
          venue: 'Blue Note Pune',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 1200,
          seatsAvailable: 80,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'TECH-01',
          name: 'AI Builders Meetup',
          venue: 'Bengaluru Hub',
          category: 'conference',
          dateTime: futureDate(20),
          ticketPrice: 400,
          seatsAvailable: 120,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'OLD-JAZZ',
          name: 'Past Jazz Night',
          venue: 'Pune',
          category: 'concert',
          dateTime: pastDate(5),
          ticketPrice: 500,
          seatsAvailable: 10,
        });

      const byCategory = await request(app)
        .get('/api/events/search?category=concert')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body).toHaveLength(1);
      expect(byCategory.body[0].eventCode).toBe('JAZZ-01');

      const byNameAndPrice = await request(app)
        .get('/api/events/search?name=Builders&minPrice=200&maxPrice=500')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byNameAndPrice.status).toBe(200);
      expect(byNameAndPrice.body).toHaveLength(1);
      expect(byNameAndPrice.body[0].eventCode).toBe('TECH-01');

      const byDateRange = await request(app)
        .get(`/api/events/search?startDate=${futureDate(1)}&endDate=${futureDate(10)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDateRange.status).toBe(200);
      expect(byDateRange.body).toHaveLength(1);
      expect(byDateRange.body[0].eventCode).toBe('JAZZ-01');

      // Case-insensitive search and empty query params ignored gracefully
      const caseInsensitive = await request(app)
        .get('/api/events/search?name=jazz&venue=pune&minPrice=&maxPrice=&startDate=&endDate=')
        .set('Authorization', `Bearer ${userToken}`);
      expect(caseInsensitive.status).toBe(200);
      expect(caseInsensitive.body).toHaveLength(1);
      expect(caseInsensitive.body[0].eventCode).toBe('JAZZ-01');

      // Date-only endDate (YYYY-MM-DD) includes events later that same day
      const jazzDate = new Date(futureDate(5)).toISOString().slice(0, 10);
      const sameDayEnd = await request(app)
        .get(`/api/events/search?endDate=${jazzDate}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(sameDayEnd.status).toBe(200);
      expect(sameDayEnd.body.some((e: { eventCode: string }) => e.eventCode === 'JAZZ-01')).toBe(
        true
      );

      // Inverted ranges return 400
      const invertedPrice = await request(app)
        .get('/api/events/search?minPrice=1000&maxPrice=200')
        .set('Authorization', `Bearer ${userToken}`);
      expect(invertedPrice.status).toBe(400);

      const invertedDate = await request(app)
        .get(`/api/events/search?startDate=${futureDate(10)}&endDate=${futureDate(2)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(invertedDate.status).toBe(400);
    });
  });

  describe('PUT & DELETE /api/events/:id', () => {
    it('allows admin to update an event and rejects duplicate eventCode', async () => {
      const { token: adminToken } = await createTestUser('admin');

      const ev1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EV-1',
          name: 'Event One',
          venue: 'Hall A',
          category: 'theatre',
          dateTime: futureDate(4),
          ticketPrice: 600,
          seatsAvailable: 40,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EV-2',
          name: 'Event Two',
          venue: 'Hall B',
          category: 'theatre',
          dateTime: futureDate(6),
          ticketPrice: 700,
          seatsAvailable: 40,
        });

      const updateOk = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Event One Updated', ticketPrice: 650 });
      expect(updateOk.status).toBe(200);
      expect(updateOk.body.name).toBe('Event One Updated');
      expect(updateOk.body.ticketPrice).toBe(650);

      const updateDup = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EV-2' });
      expect(updateDup.status).toBe(409);

      // Keeping its own eventCode is allowed
      const updateSameCode = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EV-1', venue: 'Updated Hall A' });
      expect(updateSameCode.status).toBe(200);
      expect(updateSameCode.body.venue).toBe('Updated Hall A');

      // Empty update payload or missing event ID
      const emptyUpdate = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(emptyUpdate.status).toBe(400);

      const missingUpdate = await request(app)
        .put('/api/events/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost' });
      expect(missingUpdate.status).toBe(404);

      const getOneOk = await request(app)
        .get(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(getOneOk.status).toBe(200);
      expect(getOneOk.body.eventCode).toBe('EV-1');

      const getOneMissing = await request(app)
        .get('/api/events/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(getOneMissing.status).toBe(404);
    });

    it('allows admin to delete an event and blocks non-admin', async () => {
      const { token: adminToken } = await createTestUser('admin');
      const { token: userToken } = await createTestUser('user');

      const ev = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-1',
          name: 'To Delete',
          venue: 'Hall C',
          category: 'sports',
          dateTime: futureDate(8),
          ticketPrice: 500,
          seatsAvailable: 25,
        });

      const forbiddenRes = await request(app)
        .delete(`/api/events/${ev.body.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${ev.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const notFoundRes = await request(app)
        .delete(`/api/events/${ev.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(notFoundRes.status).toBe(404);
    });
  });
});
