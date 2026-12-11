import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ invalid_type_error: 'Tickets must be a number' })
    .int('Tickets must be a whole number')
    .min(1, 'At least 1 ticket must be booked'),
});

export const addSeatsSchema = z.object({
  seats: z
    .number({ invalid_type_error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(1, 'Must add at least 1 seat'),
});

export type BookTicketsDto = z.infer<typeof bookTicketsSchema>;
export type AddSeatsDto = z.infer<typeof addSeatsSchema>;
