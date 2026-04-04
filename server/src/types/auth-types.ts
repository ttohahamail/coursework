export interface IRegistrationData {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: 'landlord' | 'tenant';
}
