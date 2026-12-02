import type { PoolClient } from "pg";
import pool from "../../config/db.js";
import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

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

export interface EventWithOrganizer extends Event {
    organizer: {
        id: number;
        name: string;
        email: string;
    };
}

const EVENT_COLUMNS = `id, title, description, category, date, location,
    total_seats, available_seats, price, organizer_id, created_at, updated_at`;

const UPDATABLE_COLUMNS: (keyof UpdateEventInput)[] = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
];

const escapeLikePattern = (value: string): string => {
    return value.replace(/[\\%_]/g, "\\$&");
};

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

const findAll = async (search?: string): Promise<Event[]> => {
    if (!search) {
        const result = await pool.query<Event>(
            `SELECT ${EVENT_COLUMNS}
             FROM events
             ORDER BY created_at DESC, id DESC`,
        );

        return result.rows;
    }

    const result = await pool.query<Event>(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC, id DESC`,
        [`%${escapeLikePattern(search)}%`],
    );

    return result.rows;
};

const findByIdWithOrganizer = async (
    id: number,
): Promise<EventWithOrganizer | undefined> => {
    const result = await pool.query<EventWithOrganizer>(
        `SELECT e.id, e.title, e.description, e.category, e.date, e.location,
                e.total_seats, e.available_seats, e.price, e.organizer_id,
                json_build_object(
                    'id', u.id,
                    'name', u.name,
                    'email', u.email
                ) AS organizer,
                e.created_at, e.updated_at
         FROM events e
         JOIN users u ON u.id = e.organizer_id
         WHERE e.id = $1`,
        [id],
    );

    return result.rows[0];
};

const findByIdForUpdate = async (
    client: PoolClient,
    id: number,
): Promise<Event | undefined> => {
    const result = await client.query<Event>(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [id],
    );

    return result.rows[0];
};

const updateEvent = async (
    client: PoolClient,
    id: number,
    changes: UpdateEventInput,
    availableSeats?: number,
): Promise<Event> => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    for (const column of UPDATABLE_COLUMNS) {
        const value = changes[column];

        if (value !== undefined) {
            values.push(value);
            setClauses.push(`${column} = $${values.length}`);
        }
    }

    if (availableSeats !== undefined) {
        values.push(availableSeats);
        setClauses.push(`available_seats = $${values.length}`);
    }

    setClauses.push("updated_at = NOW()");
    values.push(id);

    const result = await client.query<Event>(
        `UPDATE events
         SET ${setClauses.join(", ")}
         WHERE id = $${values.length}
         RETURNING ${EVENT_COLUMNS}`,
        values,
    );

    return result.rows[0] as Event;
};

const deleteEvent = async (client: PoolClient, id: number): Promise<void> => {
    await client.query("DELETE FROM events WHERE id = $1", [id]);
};

const decrementAvailableSeats = async (
    client: PoolClient,
    id: number,
    seats: number,
): Promise<void> => {
    await client.query(
        `UPDATE events
         SET available_seats = available_seats - $1,
             updated_at = NOW()
         WHERE id = $2`,
        [seats, id],
    );
};

const incrementAvailableSeats = async (
    client: PoolClient,
    id: number,
    seats: number,
): Promise<void> => {
    await client.query(
        `UPDATE events
         SET available_seats = available_seats + $1,
             updated_at = NOW()
         WHERE id = $2`,
        [seats, id],
    );
};

export const eventRepository = {
    createEvent,
    findAll,
    findByIdWithOrganizer,
    findByIdForUpdate,
    updateEvent,
    deleteEvent,
    decrementAvailableSeats,
    incrementAvailableSeats,
};