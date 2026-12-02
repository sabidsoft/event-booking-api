import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../modules/auth/auth.repository.js";
import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";
import type { AuthPayload } from "../utils/jwt.js";

const extractToken = (header: string | undefined): string | null => {
    if (!header) {
        return null;
    }

    const value = header.trim();

    if (value.toLowerCase().startsWith("bearer ")) {
        return value.slice(7).trim() || null;
    }

    return value || null;
};

const auth =
    (...roles: UserRole[]) =>
    (req: Request, _res: Response, next: NextFunction): void => {
        const token = extractToken(req.headers.authorization);

        if (!token) {
            throw new AppError(401, "Authentication token is missing");
        }

        let user: AuthPayload;

        try {
            user = verifyToken(token);
        } catch {
            throw new AppError(401, "Invalid or expired token");
        }

        if (roles.length > 0 && !roles.includes(user.role)) {
            throw new AppError(403, "You do not have permission to perform this action");
        }

        req.user = user;
        next();
    };

export default auth;