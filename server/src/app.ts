import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import prisma from './config/database';
import authRouter from './router/authRouter';
import errorMiddleware from './middleware/error-middleware';
import apartmentRouter from './router/apartmentRouter';
import userRouter from './router/userRouter';
import bookingRouter from './router/bookingRouter'

const PORT = process.env.PORT || 8080;
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', authRouter);
app.use('/api/apartment', apartmentRouter);
app.use('/api/booking', bookingRouter)
app.use('/api/user', userRouter);
app.use(errorMiddleware);

const startServer = async (): Promise<void> => {
    try {
        await prisma.$connect();
        app.listen(PORT, () => {
            console.log(`Server was started on port ${PORT}`);
        });
    } catch (e) {
        console.error(`Server was sterted with ERROR: ${e}`);
    }
};

startServer();
