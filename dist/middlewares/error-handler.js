"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const multipart_1 = __importDefault(require("@fastify/multipart"));
const errors_js_1 = require("../utils/errors.js");
const client_js_1 = require("../generated/prisma/client.js");
function errorHandler(error, request, reply) {
    request.log.error(error);
    if (error instanceof errors_js_1.AppError) {
        return reply.code(error.statusCode).send({
            error: error.code,
            message: error.message,
        });
    }
    if (error instanceof multipart_1.default ||
        error.code === 'FST_REQ_FILE_TOO_LARGE') {
        return reply.code(413).send({
            error: 'FILE_TOO_LARGE',
            message: 'O ficheiro excede o tamanho máximo permitido (15MB).',
        });
    }
    if (error instanceof client_js_1.Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            return reply.code(409).send({
                error: 'CONFLICT',
                message: 'Já existe um registo com esses dados.',
            });
        }
        return reply.code(500).send({
            error: 'DATABASE_ERROR',
            message: 'Erro ao aceder à base de dados.',
        });
    }
    if (error.validation) {
        return reply.code(400).send({
            error: 'VALIDATION_ERROR',
            message: error.message,
        });
    }
    return reply.code(500).send({
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Ocorreu um erro inesperado. Tenta novamente mais tarde.',
    });
}
//# sourceMappingURL=error-handler.js.map