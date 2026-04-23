export interface ApartmentFilters {
    landlordId: number;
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
