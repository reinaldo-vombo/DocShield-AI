"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationRoutes = validationRoutes;
const validate_controller_1 = require("./validate.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
async function validationRoutes(fastify) {
    fastify.post('/', {
        preHandler: auth_middleware_1.requireApiKey,
        config: {
            rateLimit: {
                max: 10,
                timeWindow: '1 minute',
                keyGenerator: (request) => request.apiKeyId ?? request.ip,
            },
        },
    }, validate_controller_1.uploadValidationHandler);
}
//# sourceMappingURL=validate.routes.js.map