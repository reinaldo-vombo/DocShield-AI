"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiKeyForUser = createApiKeyForUser;
exports.generateTestApiKey = generateTestApiKey;
exports.verifyApiKey = verifyApiKey;
exports.consumeCredit = consumeCredit;
const crypto_1 = __importDefault(require("crypto"));
const prisma_js_1 = require("../../utils/prisma.js");
const errors_js_1 = require("../../utils/errors.js");
const KEY_PREFIX = 'cva_';
function hashKey(rawKey) {
    return crypto_1.default.createHash('sha256').update(rawKey).digest('hex');
}
/**
 * Cria a API key para o utilizador autenticado via Google.
 * Se já existir uma key para este email, recusa (usa o endpoint de "regenerar" no futuro).
 */
async function createApiKeyForUser(email, name) {
    const existing = await prisma_js_1.prisma.apiKey.findUnique({ where: { email } });
    if (existing) {
        throw new errors_js_1.ConflictError('Já tens uma API key. Usa o dashboard para a consultar ou regenerar.');
    }
    const rawKey = KEY_PREFIX + crypto_1.default.randomBytes(24).toString('hex');
    const keyHash = hashKey(rawKey);
    await prisma_js_1.prisma.apiKey.create({
        data: { email, name, keyHash, creditsRemaining: 100 },
    });
    return { apiKey: rawKey }; // mostrada uma única vez
}
async function generateTestApiKey(name, credits = 100) {
    const rawKey = KEY_PREFIX + crypto_1.default.randomBytes(24).toString('hex');
    const keyHash = hashKey(rawKey);
    await prisma_js_1.prisma.apiKey.create({
        data: {
            name,
            email: `${crypto_1.default.randomUUID()}@teste.local`, // email fake, só para satisfazer o campo único
            keyHash,
            creditsRemaining: credits,
            active: true,
        },
    });
    return rawKey;
}
/**
 * Usado no middleware de autenticação das rotas de validação (já existente).
 */
async function verifyApiKey(rawKey) {
    const keyHash = hashKey(rawKey);
    const apiKey = await prisma_js_1.prisma.apiKey.findUnique({ where: { keyHash } });
    if (!apiKey)
        throw new errors_js_1.UnauthorizedError('API key inválida.');
    if (!apiKey.active)
        throw new errors_js_1.UnauthorizedError('API key desativada.');
    if (apiKey.creditsRemaining <= 0)
        throw new errors_js_1.UnauthorizedError('Créditos esgotados.');
    return apiKey;
}
async function consumeCredit(apiKeyId) {
    await prisma_js_1.prisma.apiKey.update({
        where: { id: apiKeyId },
        data: { creditsRemaining: { decrement: 1 } },
    });
}
//# sourceMappingURL=api-key.service.js.map