import type { FastifyInstance } from 'fastify';
import { requireGoogleAuth } from '../../middlewares/google-auth.middleware.js';
import { createApiKeyHandler } from './api-key.controller.js';

export async function apiKeyRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/api-keys',
    { preHandler: requireGoogleAuth },
    createApiKeyHandler,
  );
}
