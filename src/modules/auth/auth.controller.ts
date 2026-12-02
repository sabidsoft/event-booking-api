import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { authService } from "./auth.service.js";
import type { LoginInput, SignupInput } from "./auth.validation.js";

const signup = async (req: Request, res: Response): Promise<void> => {
    const user = await authService.signup(req.body as SignupInput);

    sendResponse(res, {
        statusCode: 201,
        message: "User registered successfully",
        data: user,
    });
};

const login = async (req: Request, res: Response): Promise<void> => {
    const result = await authService.login(req.body as LoginInput);

    sendResponse(res, {
        statusCode: 200,
        message: "Login successful",
        data: result,
    });
};

export const authController = {
    signup,
    login,
};