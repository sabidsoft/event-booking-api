import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { idParamSchema } from "../../utils/validation.js";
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

router.patch(
    "/:id/cancel",
    auth(),
    validate(idParamSchema, "params"),
    bookingController.cancelBooking,
);

export const bookingRoutes = router;