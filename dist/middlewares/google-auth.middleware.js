"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireGoogleAuth = requireGoogleAuth;
const google_auth_library_1 = require("google-auth-library");
const errors_js_1 = require("../utils/errors.js");
const env_js_1 = require("../conf/env.js");
const client = new google_auth_library_1.OAuth2Client(env_js_1.env.GOOGLE_CLIENT_ID);
async function requireGoogleAuth(request, reply) {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new errors_js_1.UnauthorizedError('Falta o token de autenticação do Google.');
    }
    const idToken = authHeader.replace('Bearer ', '').trim();
    try {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: env_js_1.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload.email_verified) {
            throw new errors_js_1.UnauthorizedError('Email do Google não verificado.');
        }
        request.googleUser = {
            email: payload.email,
            name: payload.name ?? payload.email.split('@')[0],
        };
    }
    catch {
        throw new errors_js_1.UnauthorizedError('Token do Google inválido ou expirado.');
    }
}
//# sourceMappingURL=google-auth.middleware.js.map