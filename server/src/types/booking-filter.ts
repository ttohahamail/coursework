export default interface bookingFilter {
    apartmentId?: number;
    dateFrom?: Date;
    dateTo?: Date;
    createdAt?: Date;
    minPrice?: number;
    maxPrice?: number;
    status?: bookingStatus;
}

export enum bookingStatus{
    pending = 'pending',
    paid = 'paid',
    confirmed = 'confirmed',
    cancelled = 'cancelled'
}
