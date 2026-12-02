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