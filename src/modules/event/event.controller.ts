import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import sendResponse from "../../utils/sendResponse.js";
import { eventService } from "./event.service.js";
import type { CreateEventInput } from "./event.validation.js";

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

export const eventController = {
    createEvent,
};