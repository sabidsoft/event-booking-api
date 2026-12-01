import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { authService } from "./auth.service.js";
import type { SignupInput } from "./auth.validation.js";

const signup = async (req: Request, res: Response): Promise<void> => {
    const user = await authService.signup(req.body as SignupInput);

    sendResponse(res, {
        statusCode: 201,
        message: "User registered successfully",
        data: user,
    });
};

export const authController = {
    signup,
};