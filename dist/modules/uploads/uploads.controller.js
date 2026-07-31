"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadHandler = uploadHandler;
const uploads_service_1 = require("./uploads.service");
const prisma_1 = require("../../utils/prisma");
const errors_1 = require("../../utils/errors");
async function uploadHandler(request, reply) {
    const key = request.params['*'];
    const validation = await prisma_1.prisma.validation.findFirst({
        where: { fileKey: key },
    });
    if (!validation) {
        throw new errors_1.NotFoundError('Ficheiro não encontrado.');
    }
    const result = await (0, uploads_service_1.uploadService)(key);
    reply.header('Content-Type', validation.fileMime);
    reply.header('Content-Disposition', `inline; filename="${validation.fileName}"`);
    reply.header('Content-Type', 'application/pdf');
    return reply.send(result);
}
//# sourceMappingURL=uploads.controller.js.map