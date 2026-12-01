import express from "express";
import type { Application, Request, Response } from "express";

const app: Application = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running.",
    });
});

export default app;