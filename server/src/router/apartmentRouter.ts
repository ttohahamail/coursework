import { Router } from 'express';
import authMiddleware from '../middleware/auth-middleware';
import ApartmentController from '../controllers/apartmentController';
import roleMiddleware from '../middleware/role-middleware';

const apartmentRouter = Router();

apartmentRouter.post(
    '/',
    authMiddleware,
    roleMiddleware(['landlord']),
    ApartmentController.create
);
apartmentRouter.patch(
    '/:apartmentId',
    authMiddleware,
    roleMiddleware(['landlord']),
    ApartmentController.update
);
apartmentRouter.delete(
    '/:apartmentId',
    authMiddleware,
    roleMiddleware(['landlord']),
    ApartmentController.delete
);
apartmentRouter.get('/:apartmentId', ApartmentController.getOne);
apartmentRouter.get('/', ApartmentController.getApartments);
// apartmentRouter.get('/', ApartmentController.getApartments);
// apartmentRouter.get(
//     // '/get-landlord-apartments/:landlordId',
//     '/',
//     // authMiddleware,
//     ApartmentController.getLandlordApartments
// );

export default apartmentRouter;
