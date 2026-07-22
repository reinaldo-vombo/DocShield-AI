import type { FastifyRequest, FastifyReply } from 'fastify';
import { createApiKeyForUser } from './api-key.service.js';

export async function createApiKeyHandler(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { email, name } = request.googleUser!; // já validado pelo middleware
  const result = await createApiKeyForUser(email, name);
  return reply.code(201).send(result);
}
