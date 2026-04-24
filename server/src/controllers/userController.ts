import { NextFunction, Request, Response } from 'express';
import userService from '../service/userService';
import { uploadToCloudinary } from '../service/upload-service';
import ApiError from '../exceptions/api-error';

class UserController {
    async updateProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user?.id;
            if (!userId) throw ApiError.UnauthorizedError();

            const { name, phone } = req.body;
            const user = await userService.updateProfile(userId, { name, phone });
            return res.json({ status: 'success', user });
        } catch (e) {
            next(e);
        }
    }

    async uploadAvatar(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user?.id;
            if (!userId) throw ApiError.UnauthorizedError();

            if (!req.file) throw ApiError.BadRequest('No file provided');

            const avatarUrl = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
            const user = await userService.updateProfile(userId, { avatarUrl });
            return res.json({ status: 'success', user });
        } catch (e) {
            next(e);
        }
    }
}

export default new UserController();