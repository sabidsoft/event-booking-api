import { eventRepository } from "./event.repository.js";
import type { Event } from "./event.repository.js";
import type { CreateEventInput } from "./event.validation.js";

const createEvent = async (
    payload: CreateEventInput,
    organizerId: number,
): Promise<Event> => {
    return eventRepository.createEvent(payload, organizerId);
};

export const eventService = {
    createEvent,
};