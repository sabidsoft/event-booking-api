export interface ErrorDetail {
    field: string;
    message: string;
}

class AppError extends Error {
    public readonly statusCode: number;
    public readonly errors: ErrorDetail[] | undefined;

    constructor(statusCode: number, message: string, errors?: ErrorDetail[]) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.errors = errors;
    }
}

export default AppError;