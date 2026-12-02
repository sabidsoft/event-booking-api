import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import { createEventSchema } from "./event.validation.js";

const router = Router();

router.post(
    "/",
    auth("organizer"),
    validate(createEventSchema),
    eventController.createEvent,
);

export const eventRoutes = router;