"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const multipart_1 = __importDefault(require("@fastify/multipart"));
const env_1 = require("./conf/env");
const rate_limit_1 = __importDefault(require("@fastify/rate-limit"));
const error_handler_1 = require("./middlewares/error-handler");
const routes_1 = __importDefault(require("./routes"));
const static_1 = __importDefault(require("@fastify/static"));
const path_1 = __importDefault(require("path"));
const fastify = (0, fastify_1.default)();
async function start() {
    await fastify.register(rate_limit_1.default, {
        max: 100,
        timeWindow: '1 minute',
    });
    await fastify.register(multipart_1.default, {
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
    });
    fastify.register(static_1.default, {
        root: path_1.default.join(__dirname, '..', 'uploads'), // ajusta para o UPLOAD_DIR real
        prefix: '/uploads/',
        decorateReply: false,
    });
    fastify.get('/health', async () => {
        return { status: 'ok' };
    });
    await fastify.register(routes_1.default, {
        prefix: '/api/v1',
    });
    fastify.setErrorHandler(error_handler_1.errorHandler);
    const port = Number(env_1.env.PORT) || 3000;
    try {
        await fastify.listen({
            port,
            host: '0.0.0.0',
        });
        console.log(`Servidor está rodando em http://localhost:${port}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=server.js.map