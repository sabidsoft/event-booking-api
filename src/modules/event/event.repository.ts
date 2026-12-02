import pool from "../../config/db.js";
import type { CreateEventInput } from "./event.validation.js";

export interface Event {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

const EVENT_COLUMNS = `id, title, description, category, date, location,
    total_seats, available_seats, price, organizer_id, created_at, updated_at`;

const createEvent = async (
    event: CreateEventInput,
    organizerId: number,
): Promise<Event> => {
    const result = await pool.query<Event>(
        `INSERT INTO events
            (title, description, category, date, location,
             total_seats, available_seats, price, organizer_id)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
         RETURNING ${EVENT_COLUMNS}`,
        [
            event.title,
            event.description,
            event.category,
            event.date,
            event.location,
            event.total_seats,
            event.price,
            organizerId,
        ],
    );

    return result.rows[0] as Event;
};

export const eventRepository = {
    createEvent,
};