import { realpathSync } from 'node:fs';
import prisma from '../config/database';
import ApartmentDto from '../dtos/apartment-dto';
import ApiError from '../exceptions/api-error';
import { ApartmentCreate, ApartmentUpdate } from '../types/apartment-create';
import { ApartmentFilters } from '../types/apartment-types';

class ApartmentService {
    async create(data: ApartmentCreate) {
        if (!data.title?.trim()) {
            throw ApiError.BadRequest('Title is required');
        }
        if (!data.address?.trim()) {
            throw ApiError.BadRequest('Address is required');
        }
        if (!data.city?.trim()) {
            throw ApiError.BadRequest('City is required');
        }
        if (data.pricePerNight || data.pricePerNight <= 0) {
            throw ApiError.BadRequest('Price per night must be greater than 0');
        }

        if (data.rooms && data.rooms < 1) {
            throw ApiError.BadRequest('Rooms must be at least 1');
        }
        if (data.maxGuests && data.maxGuests < 1) {
            throw ApiError.BadRequest('Max guests must be at least 1');
        }
        try {
            const apartment = await prisma.apartment.create({
                data,
            });

            const apartmentDto = new ApartmentDto(apartment);

            return apartmentDto;
        } catch (e: any) {
            throw ApiError.BadRequest('Apartment was not deleted', e);
        }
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

    async getApartments(page: number, limit: number, filter: ApartmentFilters) {
        const where: any = {};

        if (filter.landlordId) where.landlordId = filter.landlordId;
        if (filter.address) where.address = { contains: filter.address.trim() };
        if (filter.city) where.city = { contains: filter.city.trim() };
        if (filter.rooms) where.rooms = Number(filter.rooms);
        if (filter.maxGuests) where.maxGuests = { gte: Number(filter.maxGuests) };
        if (filter.createdAt) where.createdAt = filter.createdAt;

        if (filter.maxPrice || filter.minPrice) {
            where.pricePerNight = {};
            if (filter.maxPrice) where.pricePerNight.lte = Number(filter.maxPrice);
            if (filter.minPrice) where.pricePerNight.gte = Number(filter.minPrice);
        }

        if (filter.amenities?.length) {
            where.AND = filter.amenities.map((amenity: string) => ({
                amenities: {
                    path: '$',
                    array_contains: amenity,
                },
            }));
        }

        const searchTerm = filter.title?.trim();
        if (searchTerm) {
            where.OR = [
                { title: { contains: searchTerm } },
                { description: { contains: searchTerm } },
                { address: { contains: searchTerm } },
            ];
        }

        const SORTABLE_FIELDS: Record<string, any> = {
            price_asc: { pricePerNight: 'asc' },
            price_desc: { pricePerNight: 'desc' },
            newest: { createdAt: 'desc' },
            oldest: { createdAt: 'asc' },
            rating: { reviews: { _count: 'desc' } },
        };

        const orderBy: any[] = [];

        if (filter.orderRule && SORTABLE_FIELDS[filter.orderRule]) {
            orderBy.push(SORTABLE_FIELDS[filter.orderRule]);
        } else {
            orderBy.push({ createdAt: 'desc' });
        }

        const skip = (page - 1) * limit;

        const [apartments, total] = await Promise.all([
            prisma.apartment.findMany({ where, skip, take: limit, orderBy }),
            prisma.apartment.count({ where }),
        ]);

        return {
            total,
            apartments,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async update(data: ApartmentUpdate, landlordId: number) {
        if (data.maxGuests && data.maxGuests < 1) {
            throw ApiError.BadRequest('Max guests must be at least 1');
        }

        if (data.rooms && data.rooms < 1) {
            throw ApiError.BadRequest('Rooms must be at least 1');
        }

        if (data.pricePerNight && data.pricePerNight <= 0) {
            throw ApiError.BadRequest('Price per night must be greater than 0');
        }

        const { apartmentId, ...safeData } = data;

        try {
            const apartment = await prisma.apartment.update({
                where: {
                    id: data.apartmentId,
                    landlordId,
                },
                data: safeData,
            });

            const apartmentDto = new ApartmentDto(apartment);
            return apartmentDto;
        } catch (e: any) {
            throw ApiError.BadRequest('Update apartment error', e);
        }
    }

    async delete(apartmentId: number, landlordId: number) {
        if (!apartmentId || isNaN(apartmentId)) {
            throw ApiError.BadRequest('Invalid apartment ID');
        }
        if (!landlordId) {
            throw ApiError.UnauthorizedError();
        }

        try {
            const apartment = await prisma.apartment.delete({
                where: { id: apartmentId, landlordId },
            });

            const apartmentDto = new ApartmentDto(apartment);

            return apartmentDto;
        } catch (e) {
            throw ApiError.BadRequest('Apartment was not deleted');
        }
    }

    async getLandlordApartments(landlordId: number, page: number, limit: number) {
        if (!landlordId) {
            throw ApiError.BadRequest('LandlordId is undefided');
        }

        try {
            const skip = (page - 1) * limit;
            const apartment = await prisma.apartment.findMany({
                where: { landlordId },
                skip,
                take: limit,
            });

            return apartment;
        } catch (e: any) {
            throw ApiError.BadRequest('Apartments were not founded', e);
        }
    }
}

export default new ApartmentService();
