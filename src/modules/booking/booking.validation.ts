import { z } from "zod";

export const createBookingSchema = z.object({
    event_id: z
        .int32({ error: "Event id must be an integer" })
        .positive("Event id must be a positive integer"),
    tickets_booked: z
        .int32({ error: "Tickets booked must be an integer" })
        .min(1, "Must be at least 1"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;