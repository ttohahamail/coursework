import { User } from '@prisma/client';

export default class UserDto {
    id: number;
    email: string;
    role: string;
    isActivated: boolean;
    name: string;
    phone: string | null;
    avatarUrl: string | null;

    constructor(user: User) {
        this.id          = user.id;
        this.email       = user.email;
        this.role        = user.role;
        this.isActivated = user.isActivated;
        this.name        = user.name;
        this.phone       = user.phone ?? null;
        this.avatarUrl   = user.avatarUrl ?? null;
    }
}