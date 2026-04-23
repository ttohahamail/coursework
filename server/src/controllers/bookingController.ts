import { NextFunction, Request, Response } from 'express';
import bookingService from '../service/booking-service';
import parseDate from '../utils/parseDate';
import bookingFilter, { bookingStatus } from '../types/booking-filter';
import pagination from '../types/paginatoion-tipe';
import { Role } from '@prisma/client';
import { IUserAuthDao } from '../types/user-types';
import ApiError from '../exceptions/api-error';

class bookingController {
    async create(req: Request, res: Response, next: NextFunction) {
        const { id, role, email } = (req as any).user as IUserAuthDao;
        const { apartmentId, checkInDate, checkOutDate, guestsCount } = req.body;
        const user: IUserAuthDao = {
            id: Number(id),
            role,
            email,
        };

        const booking = await bookingService.create(
            user,
            Number(apartmentId),
            new Date(checkInDate),
            new Date(checkOutDate),
            Number(guestsCount)
        );
        res.json({
            status: 'success',
            booking,
        });
    }

    async findBooking(req: Request, res: Response, next: NextFunction) {
        try {
            const { id, role, email } = (req as any).user as IUserAuthDao;
            const {
                apartmentId,
                dateFrom,
                dateTo,
                createdAt,
                minPrice,
                maxPrice,
                status,
                page = 1,
                limit = 10,
            } = req.query;

            const filter: bookingFilter = {
                apartmentId: apartmentId ? Number(apartmentId) : undefined,
                dateFrom: dateFrom ? parseDate(dateFrom) : undefined,
                dateTo: dateTo ? parseDate(dateTo) : undefined,
                createdAt: createdAt ? parseDate(createdAt) : undefined,
                minPrice: minPrice ? Number(minPrice) : undefined,
                maxPrice: maxPrice ? Number(maxPrice) : undefined,
                status: (status ? status : undefined) as bookingStatus,
            };

            const user: IUserAuthDao = {
                id,
                role,
                email,
            };

            const pagination: pagination = {
                page: Math.max(1, Number(page) || 1),
                limit: Math.min(100, Math.max(1, Number(limit) || 10)),
            };

            const booking = await bookingService.findBooking(user, filter, pagination);

            return res.json({ status: 'success', booking });
        } catch (e) {
            next(e);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const bookingId = req.params.id;
            const { id, role, email } = (req as any).user as IUserAuthDao;
            const user: IUserAuthDao = {
                id,
                role,
                email,
            };

            const booking = await bookingService.delete(Number(bookingId), user);

            res.json({
                status: 'success',
                booking,
            });
        } catch (e) {
            next(e);
        }
    }

    async getBookedDates(req: Request, res: Response, next: NextFunction) {
        try {
            const apartmentId = Number(req.params.apartmentId);
            const dates = await bookingService.getBookedDates(apartmentId);
            res.json(dates);
        } catch (e) {
            next(e);
        }
    }

    async confirm(req: Request, res: Response, next: NextFunction) {
        try {
            const link = req.params.link as string;

            await bookingService.confirm(link);
            res.redirect(process.env.CLIENT_URL as string);
        } catch (e) {
            next(e);
        }
    }
}

export default new bookingController();
