import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import sendResponse from "../../utils/sendResponse.js";
import { eventService } from "./event.service.js";
import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

const createEvent = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new AppError(401, "Authentication required");
    }

    const event = await eventService.createEvent(
        req.body as CreateEventInput,
        req.user.id,
    );

    sendResponse(res, {
        statusCode: 201,
        message: "Event created successfully",
        data: event,
    });
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
    const search =
        typeof req.query.search === "string" ? req.query.search.trim() : undefined;

    const events = await eventService.getAllEvents(search);

    sendResponse(res, {
        statusCode: 200,
        message: "Events retrieved successfully",
        data: events,
    });
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
    const event = await eventService.getEventById(Number(req.params.id));

    sendResponse(res, {
        statusCode: 200,
        message: "Event retrieved successfully",
        data: event,
    });
};

const updateEvent = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new AppError(401, "Authentication required");
    }

    const event = await eventService.updateEvent(
        Number(req.params.id),
        req.user.id,
        req.body as UpdateEventInput,
    );

    sendResponse(res, {
        statusCode: 200,
        message: "Event updated successfully",
        data: event,
    });
};

const deleteEvent = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new AppError(401, "Authentication required");
    }

    await eventService.deleteEvent(Number(req.params.id), req.user.id);

    sendResponse(res, {
        statusCode: 200,
        message: "Event deleted successfully",
        data: null,
    });
};

export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};