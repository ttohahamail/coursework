export interface User {
    id: number;
    email: string;
    password_hash: string;
    name: string;
    phone: string | null;
    avatar_url: string | null;
    role: 'landlord' | 'tenant';
    created_at: Date;
    updated_at: Date;
}

export type CreateUserData = Omit<User, 'id' | 'created_at' | 'updated_at'>;

// export interface LiginRequest{
//     email:string;
//     password: string
// }
