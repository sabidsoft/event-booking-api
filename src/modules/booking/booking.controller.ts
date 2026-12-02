import type { Request, Response } from "express";
import AppError from "../../utils/AppError.js";
import sendResponse from "../../utils/sendResponse.js";
import { bookingService } from "./booking.service.js";
import type { CreateBookingInput } from "./booking.validation.js";

const createBooking = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new AppError(401, "Authentication required");
    }

    const booking = await bookingService.createBooking(
        req.body as CreateBookingInput,
        req.user.id,
    );

    sendResponse(res, {
        statusCode: 201,
        message: "Tickets booked successfully",
        data: booking,
    });
};

export const bookingController = {
    createBooking,
};