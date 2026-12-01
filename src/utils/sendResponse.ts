import type { Response } from "express";

interface SuccessResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

const sendResponse = <T>(
    res: Response,
    { statusCode, message, data }: SuccessResponse<T>,
): void => {
    res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};

export default sendResponse;