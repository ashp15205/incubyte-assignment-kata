import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2, 'Event code is required'),
  name: z.string().trim().min(2, 'Event name is required'),
  description: z.string().trim().optional().default(''),
  venue: z.string().trim().min(2, 'Venue is required'),
  category: z.string().trim().min(2, 'Category is required').toLowerCase(),
  dateTime: z.coerce.date({ invalid_type_error: 'Valid dateTime is required' }),
  ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z.coerce
    .number()
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative'),
});

export const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const searchEventQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().toLowerCase().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});

export type CreateEventDto = z.infer<typeof createEventSchema>;
export type UpdateEventDto = z.infer<typeof updateEventSchema>;
export type SearchEventQueryDto = z.infer<typeof searchEventQuerySchema>;
