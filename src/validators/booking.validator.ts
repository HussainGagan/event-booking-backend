import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z.number().int().positive(),
  quantity: z.number().int().positive().max(10),
});
