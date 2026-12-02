import AppError from "../../utils/AppError.js";
import withTransaction from "../../utils/withTransaction.js";
import { bookingRepository } from "../booking/booking.repository.js";
import { eventRepository } from "./event.repository.js";
import type { Event, EventWithOrganizer } from "./event.repository.js";
import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

const createEvent = async (
    payload: CreateEventInput,
    organizerId: number,
): Promise<Event> => {
    return eventRepository.createEvent(payload, organizerId);
};

const getAllEvents = async (search?: string): Promise<Event[]> => {
    return eventRepository.findAll(search);
};

const getEventById = async (id: number): Promise<EventWithOrganizer> => {
    const event = await eventRepository.findByIdWithOrganizer(id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    return event;
};

const updateEvent = async (
    eventId: number,
    userId: number,
    payload: UpdateEventInput,
): Promise<Event> => {
    return withTransaction(async (client) => {
        const event = await eventRepository.findByIdForUpdate(client, eventId);

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id !== userId) {
            throw new AppError(403, "You can only update your own events");
        }

        let availableSeats: number | undefined;

        if (payload.total_seats !== undefined) {
            const sold = await bookingRepository.countConfirmedTickets(
                client,
                event.id,
            );

            availableSeats = payload.total_seats - sold;

            if (availableSeats < 0) {
                throw new AppError(
                    400,
                    `Total seats cannot be less than tickets already sold (${sold})`,
                );
            }
        }

        return eventRepository.updateEvent(
            client,
            event.id,
            payload,
            availableSeats,
        );
    });
};

const deleteEvent = async (eventId: number, userId: number): Promise<void> => {
    await withTransaction(async (client) => {
        const event = await eventRepository.findByIdForUpdate(client, eventId);

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id !== userId) {
            throw new AppError(403, "You can only delete your own events");
        }

        const confirmedTickets = await bookingRepository.countConfirmedTickets(
            client,
            event.id,
        );

        if (confirmedTickets > 0) {
            throw new AppError(
                400,
                "Cannot delete an event that has confirmed bookings",
            );
        }

        await eventRepository.deleteEvent(client, event.id);
    });
};

export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};