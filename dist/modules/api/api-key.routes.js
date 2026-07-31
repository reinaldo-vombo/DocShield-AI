"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiKeyRoutes = apiKeyRoutes;
const google_auth_middleware_js_1 = require("../../middlewares/google-auth.middleware.js");
const api_key_controller_js_1 = require("./api-key.controller.js");
async function apiKeyRoutes(fastify) {
    fastify.post('/api-keys', { preHandler: google_auth_middleware_js_1.requireGoogleAuth }, api_key_controller_js_1.createApiKeyHandler);
}
//# sourceMappingURL=api-key.routes.js.map