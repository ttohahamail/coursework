import { features } from 'node:process';
import prisma from '../config/database';
import uuid from 'uuid';
import ApiError from '../exceptions/api-error';
import pagination from '../types/paginatoion-tipe';
import bookingFilter from '../types/booking-filter';
import { IUserAuthDao } from '../types/user-types';
import { Prisma } from '@prisma/client';
import mailService from './mail-service';

class BookingService {
    async create(
        user: IUserAuthDao,
        apartmentId: number,
        checkInDate: Date,
        checkOutDate: Date,
        guestsCount: number
    ) {
        if (!user.id || user.id <= 0) {
            throw ApiError.UnauthorizedError();
        }
        if (checkInDate >= checkOutDate) {
            throw ApiError.BadRequest('Check-in date must be before check-out date');
        }
        if (checkInDate < new Date()) {
            throw ApiError.BadRequest('Check-in date cannot be in the past');
        }

        const apartment = await prisma.apartment.findUnique({
            where: { id: apartmentId },
        });
        if (!apartment) {
            throw ApiError.BadRequest('Apartment not found');
        }
        if (apartment.landlordId === user.id) {
            throw ApiError.BadRequest('You cannot book your own apartment');
        }
        if (guestsCount > apartment.maxGuests) {
            throw ApiError.BadRequest(`Maximum guests is ${apartment.maxGuests}`);
        }

        const existingBooking = await prisma.booking.findFirst({
            where: {
                apartmentId: apartmentId,
                status: { not: 'cancelled' },
                AND: [
                    { checkInDate: { lte: checkOutDate } },
                    { checkOutDate: { gte: checkInDate } },
                ],
            },
        });
        if (existingBooking) {
            throw ApiError.BadRequest('Apartment is already booked for these dates');
        }

        const activationLink = uuid.v4();
        const MS_PER_DAY = 1000 * 60 * 60 * 24;
        const nights = (checkOutDate.getTime() - checkInDate.getTime()) / MS_PER_DAY;
        const totalPrice = nights * apartment.pricePerNight;

        const booking = await prisma.booking.create({
            data: {
                apartmentId,
                tenantId: user.id,
                checkInDate,
                checkOutDate,
                guestsCount,
                totalPrice,
                status: 'pending',
                activationLink,
            },
        });

        await mailService.sendActivationMail(
            user.email,
            `${process.env.API_URL}/api/auth/booking/confirm/${activationLink}`,
            'Подтвердить бронь'
        );

        return { data: { booking } };
    }

    async confirm(activationLink: string) {
        if (!activationLink) {
            throw ApiError.BadRequest('Incorrect link');
        }

        const booking = await prisma.booking.findUnique({
            where: { activationLink },
        });

        if (!booking) {
            throw ApiError.BadRequest('Booking was not found');
        }

        await prisma.booking.update({
            where: { activationLink },
            data: { status: 'confirmed' },
        });
    }

    async getBookedDates(apartmentId: number) {
        const bookings = await prisma.booking.findMany({
            where: {
                apartmentId,
                status: { not: 'cancelled' },
            },
            select: {
                checkInDate: true,
                checkOutDate: true,
            },
        });

        return bookings.map((b) => ({
            checkInDate: b.checkInDate,
            checkOutDate: b.checkOutDate,
        }));
    }

    async findBooking(user: IUserAuthDao, filter: bookingFilter, pagination: pagination) {
        if (!user) {
            throw ApiError.UnauthorizedError();
        }

        const roleVariants = ['landlord', 'tenant'];
        const statusVariants = ['pending', 'paid', 'confirmed', 'cancelled'];

        if (!roleVariants.includes(user.role)) throw ApiError.BadRequest('Uncorrect user data');

        if (filter.status && !statusVariants.includes(filter.status))
            throw ApiError.BadRequest('Invalid status value');

        const where: Prisma.BookingWhereInput = {};
        if (filter.minPrice || filter.maxPrice) {
            where.totalPrice = {};
            if (filter.minPrice) {
                if (filter.minPrice < 0) throw ApiError.BadRequest('Min price cannot be negative');
                where.totalPrice.gte = filter.minPrice;
            }
            if (filter.maxPrice) {
                if (filter.maxPrice < 0) throw ApiError.BadRequest('Max price cannot be negative');
                where.totalPrice.lte = filter.maxPrice;
            }
        }

        if (filter.dateFrom) {
            where.checkInDate = { gte: filter.dateFrom };
        }
        if (filter.dateTo) {
            where.checkOutDate = { lte: filter.dateTo };
        }
        if (filter.apartmentId) where.apartmentId = filter.apartmentId;
        if (filter.createdAt) where.createdAt = filter.createdAt;
        if (filter.status) where.status = filter.status;

        if (user.role == 'tenant') {
            where.tenantId = user.id;
        } else {
            const userApartments = await prisma.apartment.findMany({
                where: { landlordId: user.id },
                select: { id: true },
            });
            if (userApartments.length === 0) {
                return {
                    booking: [],
                    pagination: { page: pagination.page, limit: pagination.limit, total: 0 },
                };
            }
            const apartmentIds = userApartments.map((i) => i.id);
            where.apartmentId = { in: apartmentIds };
        }

        const skip = (pagination.page - 1) * pagination.limit;

        const [booking, resultsFound] = await Promise.all([
            prisma.booking.findMany({
                where,
                skip,
                take: pagination.limit,
            }),
            prisma.booking.count({
                where,
            }),
        ]);

        return {
            data: {
                booking,
                pagination: {
                    page: pagination.page,
                    limit: pagination.limit,
                    skip,
                    total: resultsFound,
                },
            },
        };
    }

    async delete(id: number, user: IUserAuthDao) {
        if (!id || id <= 0) {
            throw ApiError.BadRequest('Invalid booking ID');
        }

        if (!user.id || user.id <= 0) {
            throw ApiError.UnauthorizedError();
        }

        try {
            const booking = await prisma.booking.findUnique({
                where: { id },
                include: {
                    apartment: {
                        select: { landlordId: true },
                    },
                },
            });

            if (!booking) {
                throw ApiError.BadRequest('Booking not found');
            }

            const isTenant = booking.tenantId === user.id;
            const isLandlord = booking.apartment.landlordId === user.id;

            if (!isTenant && !isLandlord) {
                throw ApiError.BadRequest('No permission to delete this booking');
            }

            const bookingDeleted = await prisma.booking.delete({
                where: { id },
            });
            return bookingDeleted;
        } catch (e) {
            throw ApiError.BadRequest('Booking not found', e as any);
        }
    }
}

export default new BookingService();
