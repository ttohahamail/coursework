import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { ITokenPayload } from '../types/token-types';
import { realpathSync } from 'node:fs';
import ApiError from '../exceptions/api-error';

class TokenService {
    generateToken(payload: ITokenPayload) {
        const accessSecret = process.env.JWT_ACCESS_SECRET;
        const refreshSecret = process.env.JWT_REFRESH_SECRET;

        if (!accessSecret || !refreshSecret) {
            throw new Error('JWT token is not defined');
        }

        const accessToken = jwt.sign(payload, accessSecret, { expiresIn: '30m' });
        const refreshToken = jwt.sign(payload, refreshSecret, { expiresIn: '30d' });

        return {
            accessToken,
            refreshToken,
        };
    }

    async saveToken(userId: number, refreshToken: string) {
        const tokenData = await prisma.token.findUnique({ where: { userId } });
        if (tokenData) {
            const updatedToken = await prisma.token.update({
                where: { userId },
                data: { refreshToken },
            });
            return updatedToken;
        }

        const token = await prisma.token.create({
            data: {
                userId,
                refreshToken,
            },
        });
        return token;
    }

    async removeToken(refreshToken: string) {
        const tokenData = await prisma.token.delete({
            where: { refreshToken },
        });

        if (!tokenData) {
            throw ApiError.BadRequest('Token not found or already removed');
        }

        return tokenData;
    }

    async validateToken(token: string, type: 'access' | 'refresh') {
        try {
            if (!token) {
                throw ApiError.UnauthorizedError();
            }

            const secret =
                type === 'access' ? process.env.JWT_ACCESS_SECRET : process.env.JWT_REFRESH_SECRET;

            const userData = jwt.verify(token, secret as string);
            return userData;
        } catch (e) {
            return null;
        }
    }

    async findToken(refreshToken: string) {
        const tokenData = await prisma.token.findUnique({
            where: { refreshToken },
        });

        if (!tokenData) {
            throw ApiError.BadRequest('Token not found');
        }

        return tokenData;
    }
}

export default new TokenService();
