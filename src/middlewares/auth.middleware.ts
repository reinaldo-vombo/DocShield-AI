import type { FastifyRequest, FastifyReply } from 'fastify';
import { verifyApiKey } from '../modules/api/api-key.service';
import { UnauthorizedError } from '../utils/errors';

// Estende o tipo do FastifyRequest para incluir o apiKeyId depois da autenticação
declare module 'fastify' {
  interface FastifyRequest {
    apiKeyId?: string;
  }
}

export async function requireApiKey(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Credenciais inválidas ou em falta.');
  }

  const rawKey = authHeader.replace('Bearer ', '').trim();

  try {
    const apiKey = await verifyApiKey(rawKey);
    request.apiKeyId = apiKey.id;
  } catch (err) {
    throw new UnauthorizedError(
      err instanceof Error ? err.message : 'Erro de autenticação.',
    );
  }
}
