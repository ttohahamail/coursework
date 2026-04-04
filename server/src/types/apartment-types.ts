export interface ApartmentFilters {
    title: string;
    address?: string;
    city?: string;
    maxPrice?: number;
    minPrice?: number;
    rooms?: number;
    maxGuests?: number;
    amenities?: string[];
    createdAt?: string;
    orderRule?: string;
}