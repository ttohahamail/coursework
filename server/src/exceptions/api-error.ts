export default class ApiError extends Error {
    status;
    errors;

    constructor(status: number, message: string, errors: any[] = []) {
        super(message);
        this.status = status;
        this.errors = errors;
    }

    static UnauthorizedError(): ApiError {
        return new ApiError(401, 'The user is not authorized');
    }

    static BadRequest(message: string, errors: any[] = []): ApiError {
        return new ApiError(400, message, errors);
    }

    static AccessDeniedError(): ApiError {
        return new ApiError(403, "You don't have permission to access this resource");
    }
}
