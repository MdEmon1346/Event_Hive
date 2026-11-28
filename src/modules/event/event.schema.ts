import { z } from "zod";

const eventFields = {
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1).max(100),
  date: z.string().datetime({ offset: true }),
  location: z.string().trim().min(1),
  total_seats: z.number().int().positive(),
  price: z.number().nonnegative()
};

export const createEventSchema = z.object(eventFields).strict();
export const updateEventSchema = z.object({
  title: eventFields.title.optional(),
  description: eventFields.description.optional(),
  category: eventFields.category.optional(),
  date: eventFields.date.optional(),
  location: eventFields.location.optional(),
  total_seats: eventFields.total_seats.optional(),
  price: eventFields.price.optional()
}).strict().refine((data) => Object.keys(data).length > 0, "At least one field is required");
