import { Router, Request, Response } from 'express';
import userController from '../controllers/authController';
import { body } from 'express-validator';
import authMiddleware from '../middleware/auth-middleware';
import roleMiddleware from '../middleware/role-middleware';

const authRouter = Router();

authRouter.post(
    '/registration',
    body('email').isEmail(),
    body('password').isLength({ min: 5, max: 32 }),
    userController.registration
);
authRouter.post('/login', userController.login);
authRouter.post('/logout', userController.logout);
authRouter.get('/activate/:link', userController.activate);
authRouter.get('/refresh', userController.refresh);
authRouter.get('/users', authMiddleware, roleMiddleware(['landlord']), userController.getUsers);

export default authRouter;
