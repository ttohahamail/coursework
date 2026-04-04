import { Router } from 'express';
import authMiddleware from '../middleware/auth-middleware';
import ApartmentController from '../controllers/apartmentController';
import roleMiddleware from '../middleware/role-middleware';

const apartmentRouter = Router();

apartmentRouter.post(
    '/create',
    // authMiddleware,
    // roleMiddleware(['landlord']),
    ApartmentController.create
);
apartmentRouter.get('/get-one/:apartmentId', ApartmentController.getOne)
apartmentRouter.get('/get-all', ApartmentController.getAll)

export default apartmentRouter;
