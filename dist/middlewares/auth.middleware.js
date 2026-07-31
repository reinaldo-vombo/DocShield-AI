"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireApiKey = requireApiKey;
const api_key_service_1 = require("../modules/api/api-key.service");
const errors_1 = require("../utils/errors");
async function requireApiKey(request, reply) {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new errors_1.UnauthorizedError('Credenciais inválidas ou em falta.');
    }
    const rawKey = authHeader.replace('Bearer ', '').trim();
    try {
        const apiKey = await (0, api_key_service_1.verifyApiKey)(rawKey);
        request.apiKeyId = apiKey.id;
    }
    catch (err) {
        throw new errors_1.UnauthorizedError(err instanceof Error ? err.message : 'Erro de autenticação.');
    }
}
//# sourceMappingURL=auth.middleware.js.map