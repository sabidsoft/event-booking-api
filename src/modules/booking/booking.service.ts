import AppError from "../../utils/AppError.js";
import withTransaction from "../../utils/withTransaction.js";
import { eventRepository } from "../event/event.repository.js";
import { bookingRepository } from "./booking.repository.js";
import type { Booking, UserBooking } from "./booking.repository.js";
import type { CreateBookingInput } from "./booking.validation.js";

const createBooking = async (
    payload: CreateBookingInput,
    userId: number,
): Promise<Booking> => {
    return withTransaction(async (client) => {
        const event = await eventRepository.findByIdForUpdate(
            client,
            payload.event_id,
        );

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id === userId) {
            throw new AppError(403, "Organizers cannot book tickets for their own events");
        }

        if (event.date.getTime() <= Date.now()) {
            throw new AppError(400, "Cannot book tickets for an event that has already passed");
        }

        if (event.available_seats < payload.tickets_booked) {
            throw new AppError(400, "Insufficient available seats for this event");
        }

        await eventRepository.decrementAvailableSeats(
            client,
            event.id,
            payload.tickets_booked,
        );

        return bookingRepository.createBooking(client, {
            eventId: event.id,
            attendeeId: userId,
            ticketsBooked: payload.tickets_booked,
            pricePerTicket: event.price,
        });
    });
};

const getUserBookings = async (userId: number): Promise<UserBooking[]> => {
    return bookingRepository.findByAttendee(userId);
};

const cancelBooking = async (
    bookingId: number,
    userId: number,
): Promise<Booking> => {
    return withTransaction(async (client) => {
        const booking = await bookingRepository.findByIdForUpdate(client, bookingId);

        if (!booking) {
            throw new AppError(404, "Booking not found");
        }

        if (booking.attendee_id !== userId) {
            throw new AppError(403, "You can only cancel your own bookings");
        }

        if (booking.status === "cancelled") {
            throw new AppError(409, "Booking is already cancelled");
        }

        const event = await eventRepository.findByIdForUpdate(
            client,
            booking.event_id,
        );

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.date.getTime() <= Date.now()) {
            throw new AppError(400, "Cannot cancel a booking after the event has started");
        }

        const cancelledBooking = await bookingRepository.cancelBooking(
            client,
            booking.id,
        );

        await eventRepository.incrementAvailableSeats(
            client,
            event.id,
            booking.tickets_booked,
        );

        return cancelledBooking;
    });
};

export const bookingService = {
    createBooking,
    getUserBookings,
    cancelBooking,
};