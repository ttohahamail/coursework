import { Response, Request, NextFunction } from 'express';
import ApiError from '../exceptions/api-error';

export default function roleMiddleware(role: string[]){
    return (req: Request, res: Response, next: NextFunction) => {
        try{
            const userRole = (req as any).user.role;
            if(!userRole){
                return next(ApiError.UnauthorizedError())
            }
            if(!role.includes(userRole)){
                return next(ApiError.AccessDeniedError())
            }
            next()
        }catch(e){
            return next(ApiError.UnauthorizedError())
        }
    }
}