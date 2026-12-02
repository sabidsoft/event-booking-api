import express from "express";
import type { Application, NextFunction, Request, Response } from "express";
import errorHandler from "./middleware/error.middleware.js";
import { authRoutes } from "./modules/auth/auth.route.js";
import { bookingRoutes } from "./modules/booking/booking.route.js";
import { eventRoutes } from "./modules/event/event.route.js";
import AppError from "./utils/AppError.js";

const app: Application = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running.",
    });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

app.use(errorHandler);

export default app;