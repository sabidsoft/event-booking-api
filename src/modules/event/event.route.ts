import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import { createEventSchema, idParamSchema } from "./event.validation.js";

const router = Router();

router.post(
    "/",
    auth("organizer"),
    validate(createEventSchema),
    eventController.createEvent,
);

router.get("/", eventController.getAllEvents);

router.get(
    "/:id",
    validate(idParamSchema, "params"),
    eventController.getEventById,
);

export const eventRoutes = router;