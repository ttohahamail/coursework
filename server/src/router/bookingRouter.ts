import { Router } from 'express';
import authMiddleware from '../middleware/auth-middleware';
import roleMiddleware from '../middleware/role-middleware';
import bookingController from '../controllers/bookingController';

const booking = Router();

booking.post('/', authMiddleware, bookingController.create);
booking.get('/', authMiddleware, bookingController.findBooking);
booking.delete('/:id', authMiddleware, bookingController.delete);
booking.get('/confirm/:link', bookingController.confirm);
booking.get('/apartment/:apartmentId/dates', bookingController.getBookedDates);

export default booking;
