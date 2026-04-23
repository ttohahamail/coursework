import { Booking } from "@prisma/client";

export default class BookingDto{
    id: number;
    apartmentId: number;
    tenantId: number;
    checkInDate: Date;
    checkOutDate: Date;
    guestsCount: number;
    totalPrice: number;
    status: string;
    accessCode: string | null;
    accessCodeExpiresAt: Date | null;
    createdAt: Date;

    constructor(booking: any){
        this.id = booking.id;
        this.apartmentId = booking.apartmentId;
        this.tenantId = booking.tenantId;
        this.checkInDate = booking.checkInDate;
        this.checkOutDate = booking.checkOutDate;
        this.guestsCount = booking.guestsCount;
        this.totalPrice = booking.totalPrice;
        this.status = booking.status;
        this.accessCode = booking.accessCode;
        this.accessCodeExpiresAt = booking.accessCodeExpiresAt;
        this.createdAt = booking.createdAt;
    }
}