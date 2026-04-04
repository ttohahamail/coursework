import { transcode } from 'node:buffer';
import prisma from '../config/database';
import ApartmentDto from '../dtos/apartment-dto';
import ApiError from '../exceptions/api-error';
import { ApartmentCreate } from './apartment-create';
import { ApartmentFilters } from '../types/apartment-types';

class ApartmentService {
    async create(data: ApartmentCreate) {
        const apartment = await prisma.apartment.create({
            data,
        });

        const apartmentDto = new ApartmentDto(apartment);

        return apartmentDto;
    }

    async getOne(apartmentId: number) {
        if (!apartmentId) {
            throw ApiError.BadRequest(`Invalid apartment ID format`);
        }

        const apartment = await prisma.apartment.findUnique({
            where: { id: apartmentId },
        });

        if (!apartment) {
            throw ApiError.BadRequest(`Apartment with id ${apartmentId} wasn't found`);
        }

        const apartmentDto = new ApartmentDto(apartment);
        return apartmentDto;
    }

    async getAll(page: number, limit: number, filter: ApartmentFilters) {
        const where: any = {};
        if (filter.address) where.address = { contains: filter.address };
        if (filter.city) where.city = filter.city;
        if (filter.maxPrice || filter.minPrice) {
            where.pricePerNight = {};
            if (filter.maxPrice) where.pricePerNight.lte = filter.maxPrice;
            if (filter.minPrice) where.pricePerNight.gte = filter.minPrice;
        }
        if (filter.rooms) where.rooms = filter.rooms;
        if (filter.maxGuests) where.maxGuests = { gte: filter.maxGuests };
        if (filter.createdAt) where.createdAt = filter.createdAt;
        if (filter.amenities?.length) {
            where.amenities = {
                path: '$',
                array_contains: filter.amenities,
            };
        }

        const orderBy: any[] = [
            {
                _relevance: {
                    fields: ['title', 'description', 'address'],
                    search: filter.title || '',
                    sort: 'desc',
                },
            },
            { createdAt: 'desc' },
        ];

        if (filter.orderRule) {
            orderBy.unshift({ [filter.orderRule]: 'desc' });
        }
        const skipApartments = (page - 1) * limit;
        const apartments = await prisma.apartment.findMany({
            where,
            skip: skipApartments,
            take: limit,
            orderBy,
        });

        const total = await prisma.apartment.findMany({
            where,
        });

        return {
            total,
            apartments
        }
    }
}

export default new ApartmentService();
