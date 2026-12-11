import { z } from 'zod';

const emptyToUndefined = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

const parseEndDate = (val: unknown) => {
  const cleaned = emptyToUndefined(val);
  if (typeof cleaned === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(cleaned.trim())) {
    return `${cleaned.trim()}T23:59:59.999Z`;
  }
  return cleaned;
};

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2, 'Event code is required').toUpperCase(),
  name: z.string().trim().min(2, 'Event name is required'),
  description: z.string().trim().optional().default(''),
  venue: z.string().trim().min(2, 'Venue is required'),
  category: z.string().trim().min(2, 'Category is required').toLowerCase(),
  dateTime: z.coerce.date({ invalid_type_error: 'Valid dateTime is required' }),
  ticketPrice: z.coerce
    .number()
    .finite('Ticket price must be a finite number')
    .min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z.coerce
    .number()
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative'),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const searchEventQuerySchema = z
  .object({
    name: z.preprocess(emptyToUndefined, z.string().trim().optional()),
    venue: z.preprocess(emptyToUndefined, z.string().trim().optional()),
    category: z.preprocess(emptyToUndefined, z.string().trim().toLowerCase().optional()),
    startDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
    endDate: z.preprocess(parseEndDate, z.coerce.date().optional()),
    minPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
    maxPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  })
  .refine(
    (q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice,
    { message: 'minPrice cannot exceed maxPrice' }
  )
  .refine(
    (q) => q.startDate === undefined || q.endDate === undefined || q.startDate <= q.endDate,
    { message: 'startDate cannot be after endDate' }
  );

export type CreateEventDto = z.infer<typeof createEventSchema>;
export type UpdateEventDto = z.infer<typeof updateEventSchema>;
export type SearchEventQueryDto = z.infer<typeof searchEventQuerySchema>;
