import { NextFunction, Request, Response } from 'express';
import ApartmentService from '../service/apartment-service';
import { ApartmentFilters } from '../types/apartment-types';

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

    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const apartmentId = Number(req.params.apartmentId);
            const apartment = await ApartmentService.getOne(apartmentId);
            return res.json(apartment);
        } catch (e) {
            next(e);
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const {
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
                limit = 10
            } = req.query;

            const filter: ApartmentFilters = {
                title: title as string,
                address: address as string,
                city: city as string,
                maxPrice: Number(maxPrice),
                minPrice: Number(minPrice),
                rooms: Number(rooms),
                maxGuests: Number(maxGuests),
                amenities: amenities ?(amenities as string).split(',') : undefined,
                createdAt: createdAt as string,
                orderRule: orderRule as string,
            }
            
            const apartments = await ApartmentService.getAll(Number(page), Number(limit), filter)

            return res.json(apartments);
        } catch (e) {
            next(e);
        }
    }
}

export default new ApartmentController();
