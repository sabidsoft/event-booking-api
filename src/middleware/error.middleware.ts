import type { NextFunction, Request, Response } from "express";
import { DatabaseError } from "pg";
import AppError from "../utils/AppError.js";

const isJsonParseError = (err: unknown): boolean =>
    err instanceof SyntaxError && "type" in err && err.type === "entity.parse.failed";

const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors && { errors: err.errors }),
        });
        return;
    }

    if (isJsonParseError(err)) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON in request body",
        });
        return;
    }

    if (err instanceof DatabaseError && err.code === "23505") {
        res.status(409).json({
            success: false,
            message: "Duplicate entry already exists",
        });
        return;
    }

    console.error(err);
    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
};

export default errorHandler;