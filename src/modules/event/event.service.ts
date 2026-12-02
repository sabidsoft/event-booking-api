import AppError from "../../utils/AppError.js";
import { eventRepository } from "./event.repository.js";
import type { Event, EventWithOrganizer } from "./event.repository.js";
import type { CreateEventInput } from "./event.validation.js";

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

export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
};