import bcrypt from 'bcrypt';
import uuid from 'uuid';
import prisma from '../config/database';
import { IRegistrationData } from '../types/auth-types';
import { IUserCreate } from '../types/user-types';
import mailService from './mail-service';
import tokenService from './token-service';
import UserDto from '../dtos/user-dto';
import ApiError from '../exceptions/api-error';
import { transcode } from 'node:buffer';
import { userInfo } from 'node:os';

class UserService {
    async registration(userData: IRegistrationData) {
        // console.log(userData)
        const candidate = await prisma.user.findUnique({
            where: { email: userData.email },
        });
        if (candidate) {
            throw ApiError.BadRequest(
                `User with this email ${candidate.email} address already created`
            );
        }

        const passwordHash = await bcrypt.hash(userData.password, 10);
        const activationLink = uuid.v4();

        const user = await prisma.user.create({
            data: {
                email: userData.email,
                passwordHash,
                name: userData.name,
                phone: userData.phone || null,
                role: userData.role || 'tenant',
                isActivated: false,
                activationLink,
            },
        });

        await mailService.sendActivationMail(
            userData.email,
            `${process.env.API_URL}/api/auth/activate/${activationLink}`,
            'Активировать аккаунт'
        );

        const userDto = new UserDto(user);
        const tokens = tokenService.generateToken({ ...userDto });
        await tokenService.saveToken(userDto.id, tokens.refreshToken);

        return {
            ...tokens,
            user: userDto,
        };
    }

    async activate(activationLink: string) {
        const userFromLink = await prisma.user.findUnique({
            where: { activationLink },
        });

        if (!userFromLink) {
            throw ApiError.BadRequest('Incorrect activation link');
        }

        await prisma.user.update({
            where: { activationLink },
            data: { isActivated: true },
        });
    }

    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw ApiError.BadRequest("The user wasn\'t found");
        }
        if (!user.isActivated) {
            throw ApiError.BadRequest('Email not activated');
        }

        const isPassEquals = await bcrypt.compare(password, user.passwordHash);

        if (!isPassEquals) {
            throw ApiError.BadRequest('Incorrect password');
        }

        const userDto = new UserDto(user);

        const tokens = await tokenService.generateToken({ ...userDto });
        await tokenService.saveToken(user.id, tokens.refreshToken);

        return {
            ...tokens,
            user: userDto,
        };
    }

    async logout(refreshToken: string) {
        const token = await tokenService.removeToken(refreshToken);
        return token;
    }

    async refrash(refreshToken: string) {
        if (!refreshToken) {
            throw ApiError.UnauthorizedError();
        }
        const userData = await tokenService.validateToken(refreshToken, 'refresh');
        const tokenFromDb = await tokenService.findToken(refreshToken);

        if (!userData || !tokenFromDb) {
            throw ApiError.UnauthorizedError();
        }

        const user = await prisma.user.findUnique({
            where: { id: tokenFromDb.userId },
        });

        if (!user) {
            throw ApiError.BadRequest("The user wasn\'t found");
        }

        const userDto = new UserDto(user);
        const tokens = tokenService.generateToken({ ...userDto });
        await tokenService.saveToken(userDto.id, tokens.refreshToken);

        return {
            ...tokens,
            user: userDto,
        };
    }

    async getUsers() {
        const users = await prisma.user.findMany();
        return users.map((user) => new UserDto(user));
    }
}

export default new UserService();
