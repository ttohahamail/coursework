import { Apartment } from '@prisma/client';

export default class ApartmentDto {
    id: number;
    title: string;
    description: string | null;
    address: string;
    city: string;
    pricePerNight: number;
    rooms: number;
    maxGuests: number;
    photos: any;
    amenities: any;
    landlordId: number;
    createdAt: Date;

    constructor(apartment: Apartment) {
        this.id = apartment.id;
        this.title = apartment.title;
        this.description = apartment.description;
        this.address = apartment.address;
        this.city = apartment.city;
        this.pricePerNight = apartment.pricePerNight;
        this.rooms = apartment.rooms;
        this.maxGuests = apartment.maxGuests;
        this.photos = apartment.photos;
        this.amenities = apartment.amenities;
        this.landlordId = apartment.landlordId;
        this.createdAt = apartment.createdAt;
    }
}
