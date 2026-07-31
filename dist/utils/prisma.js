"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const adapter_mariadb_1 = require("@prisma/adapter-mariadb");
const client_1 = require("../generated/prisma/client");
require("dotenv/config");
const env_1 = require("../conf/env");
const adapter = new adapter_mariadb_1.PrismaMariaDb({
    host: env_1.env.DB_HOST,
    port: env_1.env.DB_PORT,
    user: env_1.env.DB_USER,
    password: env_1.env.DB_PASSWORD,
    database: env_1.env.DB_NAME,
    connectionLimit: 5,
});
exports.prisma = new client_1.PrismaClient({
    adapter,
    log: ['error'],
});
//# sourceMappingURL=prisma.js.map