import { z } from "zod";

export const createEventSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  dateTime: z.string().datetime(),
  location: z.string().min(1),
  totalTickets: z.number().int().positive(),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/),
});

export const updateEventSchema = createEventSchema.partial();
