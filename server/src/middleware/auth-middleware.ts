import { NextFunction, Request, Response } from 'express';
import ApiError from '../exceptions/api-error';
import tokenService from '../service/token-service';

export default async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const authorizationHeader = req.headers.authorization;
        if (!authorizationHeader) {
            return next(ApiError.UnauthorizedError());
        }
        const accesToken = authorizationHeader.split(' ')[1];

        if (!accesToken) {
            return next(ApiError.UnauthorizedError());
        }

        const userData = await tokenService.validateToken(accesToken, 'access');

        if (!userData) {
            return next(ApiError.UnauthorizedError());
        }

        (req as any).user = userData;
        next();
    } catch (error) {
        return next(ApiError.UnauthorizedError());
    }
}
