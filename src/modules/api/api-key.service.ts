import crypto from 'crypto';
import { prisma } from '../../utils/prisma.js';
import { ConflictError, UnauthorizedError } from '../../utils/errors.js';

const KEY_PREFIX = 'cva_';

function hashKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

/**
 * Cria a API key para o utilizador autenticado via Google.
 * Se já existir uma key para este email, recusa (usa o endpoint de "regenerar" no futuro).
 */
export async function createApiKeyForUser(email: string, name: string) {
  const existing = await prisma.apiKey.findUnique({ where: { email } });

  if (existing) {
    throw new ConflictError(
      'Já tens uma API key. Usa o dashboard para a consultar ou regenerar.',
    );
  }

  const rawKey = KEY_PREFIX + crypto.randomBytes(24).toString('hex');
  const keyHash = hashKey(rawKey);

  await prisma.apiKey.create({
    data: { email, name, keyHash, creditsRemaining: 100 },
  });

  return { apiKey: rawKey }; // mostrada uma única vez
}
export async function generateTestApiKey(name: string, credits = 100) {
  const rawKey = KEY_PREFIX + crypto.randomBytes(24).toString('hex');
  const keyHash = hashKey(rawKey);

  await prisma.apiKey.create({
    data: {
      name,
      email: `${crypto.randomUUID()}@teste.local`, // email fake, só para satisfazer o campo único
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
export async function verifyApiKey(rawKey: string) {
  const keyHash = hashKey(rawKey);
  const apiKey = await prisma.apiKey.findUnique({ where: { keyHash } });

  if (!apiKey) throw new UnauthorizedError('API key inválida.');
  if (!apiKey.active) throw new UnauthorizedError('API key desativada.');
  if (apiKey.creditsRemaining <= 0)
    throw new UnauthorizedError('Créditos esgotados.');

  return apiKey;
}

export async function consumeCredit(apiKeyId: string) {
  await prisma.apiKey.update({
    where: { id: apiKeyId },
    data: { creditsRemaining: { decrement: 1 } },
  });
}
