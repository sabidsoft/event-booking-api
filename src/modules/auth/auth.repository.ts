import pool from "../../config/db.js";
import type { SignupInput } from "./auth.validation.js";

export type UserRole = SignupInput["role"];

export interface PublicUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

export interface UserWithPassword extends PublicUser {
    password: string;
}

const isEmailTaken = async (email: string): Promise<boolean> => {
    const result = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    return (result.rowCount ?? 0) > 0;
};

const findByEmail = async (email: string): Promise<UserWithPassword | undefined> => {
    const result = await pool.query<UserWithPassword>(
        `SELECT id, name, email, password, role, created_at, updated_at
         FROM users
         WHERE email = $1`,
        [email],
    );

    return result.rows[0];
};

const createUser = async (user: SignupInput): Promise<PublicUser> => {
    const result = await pool.query<PublicUser>(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
        [user.name, user.email, user.password, user.role],
    );

    return result.rows[0] as PublicUser;
};

export const authRepository = {
    isEmailTaken,
    findByEmail,
    createUser,
};