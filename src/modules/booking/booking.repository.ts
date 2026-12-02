import type { PoolClient } from "pg";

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

export const bookingRepository = {
    createBooking,
};