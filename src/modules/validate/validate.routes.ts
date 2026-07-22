import type { FastifyInstance } from 'fastify';
import { uploadValidationHandler } from './validate.controller';
import { requireApiKey } from '../../middlewares/auth.middleware';

export async function validationRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/v1/validate',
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
