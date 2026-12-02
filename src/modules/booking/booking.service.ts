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

export const bookingService = {
    createBooking,
    getUserBookings,
};