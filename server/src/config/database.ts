import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    acquireTimeout: 5000,
    connectTimeout: 5000,
    idleTimeout: 300,
    allowPublicKeyRetrieval: true,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
