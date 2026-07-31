"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadsRoutes = UploadsRoutes;
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const uploads_controller_1 = require("./uploads.controller");
async function UploadsRoutes(fastify) {
    fastify.get('/*', {
        preHandler: auth_middleware_1.requireApiKey,
        config: {
            rateLimit: {
                max: 10,
                timeWindow: '1 minute',
                keyGenerator: (request) => request.apiKeyId ?? request.ip,
            },
        },
    }, uploads_controller_1.uploadHandler);
}
//# sourceMappingURL=uploads.routes.js.map