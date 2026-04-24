import prisma from '../config/database';
import ApiError from '../exceptions/api-error';

export interface UpdateProfileDto {
    name?:      string;
    phone?:     string;
    avatarUrl?: string;
}

class UserService {
    async updateProfile(userId: number, dto: UpdateProfileDto) {
        if (!userId) throw ApiError.UnauthorizedError();

        const data: Record<string, any> = {};
        if (dto.name?.trim())      data.name      = dto.name.trim();
        if (dto.phone?.trim())     data.phone     = dto.phone.trim();
        if (dto.avatarUrl)         data.avatarUrl = dto.avatarUrl;

        if (Object.keys(data).length === 0) {
            throw ApiError.BadRequest('No fields to update');
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id:        true,
                email:     true,
                name:      true,
                phone:     true,
                avatarUrl: true,
                role:      true,
            },
        });

        return user;
    }
}

export default new UserService();