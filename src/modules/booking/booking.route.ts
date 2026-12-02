import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { bookingController } from "./booking.controller.js";
import { createBookingSchema } from "./booking.validation.js";

const router = Router();

router.post(
    "/",
    auth(),
    validate(createBookingSchema),
    bookingController.createBooking,
);

router.get("/", auth(), bookingController.getUserBookings);

export const bookingRoutes = router;