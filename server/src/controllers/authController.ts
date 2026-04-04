import { Request, Response, NextFunction } from 'express';
import userService from '../service/user-service';
import { validationResult } from 'express-validator';
import ApiError from '../exceptions/api-error';

class userController {
    async registration(req: Request, res: Response, next: NextFunction) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return next(ApiError.BadRequest('Validation error', errors.array()));
            }
            const { email, password, name, phone, role } = req.body;

            const userData = await userService.registration({
                email,
                password,
                name,
                phone,
                role,
            });

            const maxAge = 30 * 24 * 60 * 60 * 1000;
            res.cookie('refreshToken', userData.refreshToken, { maxAge, httpOnly: true });

            return res.json(userData);
        } catch (e) {
            next(e);
        }
    }

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            const userData = await userService.login(email, password);
            const maxAge = 30 * 24 * 60 * 60 * 1000;
            res.cookie('refreshToken', userData.refreshToken, { maxAge, httpOnly: true });
            return res.json(userData);
        } catch (e) {
            next(e);
        }
    }

    async logout(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = req.cookies;
            const token = await userService.logout(refreshToken);
            res.clearCookie('refreshToken');
            return res.json(token);
        } catch (e) {
            next(e);
        }
    }

    async activate(req: Request, res: Response, next: NextFunction) {
        try {
            const activationLink = req.params.link as string;
            await userService.activate(activationLink);
            return res.redirect(process.env.CLIENT_URL as string);
        } catch (e) {
            next(e);
        }
    }

    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = req.cookies;
            const userData = await userService.refrash(refreshToken);
            const maxAge = 30 * 24 * 60 * 60 * 1000;
            res.cookie('refreshToken', userData.refreshToken, { maxAge, httpOnly: true });
            return res.json(userData);
        } catch (e) {
            next(e);
        }
    }

    async getUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const users = await userService.getUsers();
            res.json(users);
        } catch (e) {
            next(e);
        }
    }
}

export default new userController();
