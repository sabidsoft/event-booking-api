import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { idParamSchema } from "../../utils/validation.js";
import { eventController } from "./event.controller.js";
import { createEventSchema, updateEventSchema } from "./event.validation.js";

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

router.patch(
    "/:id",
    auth(),
    validate(idParamSchema, "params"),
    validate(updateEventSchema),
    eventController.updateEvent,
);

router.delete(
    "/:id",
    auth(),
    validate(idParamSchema, "params"),
    eventController.deleteEvent,
);

export const eventRoutes = router;