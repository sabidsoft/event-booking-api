import bcrypt from "bcrypt";
import AppError from "../../utils/AppError.js";
import { signToken } from "../../utils/jwt.js";
import { authRepository } from "./auth.repository.js";
import type { PublicUser } from "./auth.repository.js";
import type { LoginInput, SignupInput } from "./auth.validation.js";

const SALT_ROUNDS = 10;

interface LoginResult {
    token: string;
    user: Pick<PublicUser, "id" | "name" | "email" | "role">;
}

const signup = async (payload: SignupInput): Promise<PublicUser> => {
    const emailTaken = await authRepository.isEmailTaken(payload.email);

    if (emailTaken) {
        throw new AppError(409, "Email is already registered");
    }

    const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

    return authRepository.createUser({
        ...payload,
        password: hashedPassword,
    });
};

const login = async (payload: LoginInput): Promise<LoginResult> => {
    const user = await authRepository.findByEmail(payload.email);

    const isPasswordValid = user
        ? await bcrypt.compare(payload.password, user.password)
        : false;

    if (!user || !isPasswordValid) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = signToken({ id: user.id, role: user.role });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const authService = {
    signup,
    login,
};