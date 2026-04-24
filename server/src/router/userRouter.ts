import { Router } from 'express';
import authMiddleware from '../middleware/auth-middleware';
import userController from '../controllers/userController';
import { upload } from '../service/upload-service';
 
const userRouter = Router();
 
userRouter.patch('/', authMiddleware, userController.updateProfile);
userRouter.post('/avatar', authMiddleware, upload.single('avatar'), userController.uploadAvatar);
 
export default userRouter;