import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import env from "../config/env.js";
import type { UserRole } from "../modules/auth/auth.repository.js";

export interface AuthPayload {
    id: number;
    role: UserRole;
}

export const signToken = (payload: AuthPayload): string => {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    });
};

export const verifyToken = (token: string): AuthPayload => {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
        typeof decoded !== "object" ||
        typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
        throw new Error("Invalid token payload");
    }

    return { id: decoded.id, role: decoded.role };
};