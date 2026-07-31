"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiKeyHandler = createApiKeyHandler;
const api_key_service_js_1 = require("./api-key.service.js");
async function createApiKeyHandler(request, reply) {
    const { email, name } = request.googleUser; // já validado pelo middleware
    const result = await (0, api_key_service_js_1.createApiKeyForUser)(email, name);
    return reply.code(201).send(result);
}
//# sourceMappingURL=api-key.controller.js.map