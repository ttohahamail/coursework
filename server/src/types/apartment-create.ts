export interface ApartmentCreate {
    landlordId: number;
    title: string;
    description: string;
    address: string;
    city: string;
    pricePerNight: number;
    rooms: number;
    maxGuests: number;
    photos?: string[];
    amenities?: string[];
}

export interface ApartmentUpdate {
    apartmentId: number;
    // landlordId: number;
    title?: string;
    description?: string;
    address?: string;
    city?: string;
    pricePerNight?: number;
    rooms?: number;
    maxGuests: number;
    photos?: string[];
    amenities?: string[];
}

export interface Apartment extends ApartmentCreate {
    id: number;
    createdAt?: Date;
    updatedAt?: Date;
}
