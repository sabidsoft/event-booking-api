import bcrypt from "bcrypt";
import AppError from "../../utils/AppError.js";
import { authRepository } from "./auth.repository.js";
import type { PublicUser } from "./auth.repository.js";
import type { SignupInput } from "./auth.validation.js";

const SALT_ROUNDS = 10;

const signup = async (payload: SignupInput): Promise<PublicUser> => {
    const emailTaken = await authRepository.isEmailTaken(payload.email);

    if (emailTaken)
        throw new AppError(409, "Email is already registered");

    const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

    return authRepository.createUser({
        ...payload,
        password: hashedPassword,
    });
};

export const authService = {
    signup,
};