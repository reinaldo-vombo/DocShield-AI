import type { FastifyInstance } from 'fastify';
import { uploadValidationHandler } from './validate.controller';
import { requireApiKey } from '../../middlewares/auth.middleware';

export async function validationRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/',
    {
      preHandler: requireApiKey,
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '1 minute',
          keyGenerator: (request) => request.apiKeyId ?? request.ip,
        },
      },
    },
    uploadValidationHandler,
  );
}
