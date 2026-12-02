import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError.js";

type RequestSource = "body" | "params";

const validate =
    (schema: ZodType, source: RequestSource = "body") =>
    (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join(".") || source,
                message: issue.message,
            }));

            throw new AppError(400, "Validation Error", errors);
        }

        if (source === "body") {
            req.body = result.data;
        }

        next();
    };

export default validate;