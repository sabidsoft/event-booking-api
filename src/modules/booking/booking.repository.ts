import type { PoolClient } from "pg";
import pool from "../../config/db.js";

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
    updated_at: Date;
}

export interface UserBooking {
    id: number;
    event: {
        id: number;
        title: string;
        date: Date;
        location: string;
    };
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
}

interface UserBookingRow {
    id: number;
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
    event_id: number;
    event_title: string;
    event_date: Date;
    event_location: string;
}

interface NewBooking {
    eventId: number;
    attendeeId: number;
    ticketsBooked: number;
    pricePerTicket: string;
}

const BOOKING_COLUMNS = `id, event_id, attendee_id, tickets_booked,
    total_price, status, created_at, updated_at`;

const createBooking = async (
    client: PoolClient,
    booking: NewBooking,
): Promise<Booking> => {
    const result = await client.query<Booking>(
        `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
         VALUES ($1, $2, $3::integer, $4::numeric * $3::integer)
         RETURNING ${BOOKING_COLUMNS}`,
        [
            booking.eventId,
            booking.attendeeId,
            booking.ticketsBooked,
            booking.pricePerTicket,
        ],
    );

    return result.rows[0] as Booking;
};

const findByAttendee = async (attendeeId: number): Promise<UserBooking[]> => {
    const result = await pool.query<UserBookingRow>(
        `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
                e.id AS event_id,
                e.title AS event_title,
                e.date AS event_date,
                e.location AS event_location
         FROM bookings b
         JOIN events e ON e.id = b.event_id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC, b.id DESC`,
        [attendeeId],
    );

    return result.rows.map((row) => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location,
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at,
    }));
};

const findByIdForUpdate = async (
    client: PoolClient,
    id: number,
): Promise<Booking | undefined> => {
    const result = await client.query<Booking>(
        `SELECT ${BOOKING_COLUMNS}
         FROM bookings
         WHERE id = $1
         FOR UPDATE`,
        [id],
    );

    return result.rows[0];
};

const cancelBooking = async (client: PoolClient, id: number): Promise<Booking> => {
    const result = await client.query<Booking>(
        `UPDATE bookings
         SET status = 'cancelled',
             updated_at = NOW()
         WHERE id = $1
         RETURNING ${BOOKING_COLUMNS}`,
        [id],
    );

    return result.rows[0] as Booking;
};

const countConfirmedTickets = async (
    client: PoolClient,
    eventId: number,
): Promise<number> => {
    const result = await client.query<{ sold: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::integer AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId],
    );

    return result.rows[0]?.sold ?? 0;
};

export const bookingRepository = {
    createBooking,
    findByAttendee,
    findByIdForUpdate,
    cancelBooking,
    countConfirmedTickets,
};