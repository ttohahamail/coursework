import { NextFunction, Request, Response } from 'express';
import ApartmentService from '../service/apartment-service';
import { ApartmentFilters } from '../types/apartment-types';
import apartmentService from '../service/apartment-service';
import ApiError from '../exceptions/api-error';

class ApartmentController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const landlordId = (req as any).user?.id || 40; //DELETE OR 40

            const {
                title,
                description,
                address,
                city,
                pricePerNight,
                rooms,
                maxGuests,
                photos,
                amenities,
            } = req.body;

            const apartment = await ApartmentService.create({
                landlordId,
                title,
                description,
                address,
                city,
                pricePerNight,
                rooms,
                maxGuests,
                photos,
                amenities,
            });

            res.json({ apartment });
        } catch (e) {
            next(e);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const apartmentId = Number(req.params.apartmentId);
            if (!apartmentId || isNaN(apartmentId)) {
                throw ApiError.BadRequest('Invalid apartment ID');
            }

            const landlordId = Number((req as any).user?.id) || 35; // DELETE OR 35
            if (!landlordId) {
                throw ApiError.UnauthorizedError();
            }

            const {
                title,
                description,
                address,
                city,
                pricePerNight,
                rooms,
                maxGuests,
                photos,
                amenities,
            } = req.body;

            const apartment = await apartmentService.update(
                {
                    apartmentId,
                    title,
                    description,
                    address,
                    city,
                    pricePerNight,
                    rooms,
                    maxGuests,
                    photos,
                    amenities,
                },
                landlordId
            );

            res.json({ apartment });
        } catch (e) {
            next(e);
        }
    }

    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const apartmentId = Number(req.params.apartmentId);
            const apartment = await ApartmentService.getOne(apartmentId);
            return res.json(apartment);
        } catch (e) {
            next(e);
        }
    }

    async getApartments(req: Request, res: Response, next: NextFunction) {
        try {
            const {
                landlordId,
                title,
                address,
                city,
                maxPrice,
                minPrice,
                rooms,
                maxGuests,
                amenities,
                createdAt,
                orderRule,
                page = 1,
                limit = 10,
            } = req.query;

            const filter: ApartmentFilters = {
                landlordId: Number(landlordId),
                title: title as string,
                address: address as string,
                city: city as string,
                maxPrice: Number(maxPrice),
                minPrice: Number(minPrice),
                rooms: Number(rooms),
                maxGuests: Number(maxGuests),
                amenities: amenities ? (amenities as string).split(',') : undefined,
                createdAt: createdAt as string,
                orderRule: orderRule as string,
            };

            const apartments = await ApartmentService.getApartments(Number(page), Number(limit), filter);

            return res.json(apartments);
        } catch (e) {
            next(e);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const apartmentId = Number(req.params.apartmentId);
            const landlordId = Number((req as any).user?.id) || 41; // DELETE OR 35

            const apartment = await ApartmentService.delete(apartmentId, landlordId);
            return res.json(apartment);
        } catch (e) {
            next(e);
        }
    }

    // async getLandlordApartments(req: Request, res: Response, next: NextFunction) {
    //     try {
    //         const landlordId = Number(req.params.landlordId);
    //         const page = Number(req.query.page ) || 1
    //         const limit = Number(req.query.limit ) || 10

    //         const apartments = await ApartmentService.getLandlordApartments(landlordId, page, limit)
    //         res.json(apartments);
    //     } catch (e) {
    //         next(e);
    //     }
    // }
}

export default new ApartmentController();
