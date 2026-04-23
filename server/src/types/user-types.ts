import { Role } from '@prisma/client';

export interface IUserCreate {
    email: string;
    passwordHash: string;
    name: string;
    phone?: string;
    role?: Role;
}

export interface IUserResponse {
    id: number;
    email: string;
    name: string;
    phone: string | null;
    role: Role;
    isActivated: boolean;
    createdAt: Date;
}

export interface IUserAuthDao {
    id: number;
    role: Role;
    email: string;
}

// export interface IUserUpdate {
//     name?: string
//     phone?: string
//     avatarUrl?: string
// }
