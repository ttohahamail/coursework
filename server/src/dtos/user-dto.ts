import { User } from '@prisma/client';

export default class UserDto {
    id: number;
    email: string;
    role: string;
    isActivated: boolean;

    constructor(user: User) {
        this.id = user.id;
        this.email = user.email;
        this.role = user.role;
        this.isActivated = user.isActivated;
    }
}
