"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadValidationHandler = uploadValidationHandler;
const validate_service_1 = require("./validate.service");
const errors_1 = require("../../utils/errors");
const request_formater_1 = require("../../utils/request-formater");
async function uploadValidationHandler(request, reply) {
    const file = await request.file();
    if (!file) {
        throw new errors_1.NotFoundError('Nenhum ficheiro enviado. Usa o campo "file".');
    }
    const buffer = await file.toBuffer();
    const validation = await (0, validate_service_1.createValidation)(buffer, file.filename, file.mimetype, request.apiKeyId);
    return reply.send((0, request_formater_1.formatValidationResponse)(validation));
}
//# sourceMappingURL=validate.controller.js.map