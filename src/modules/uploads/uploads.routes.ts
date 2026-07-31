import { FastifyInstance } from 'fastify';
import { requireApiKey } from '../../middlewares/auth.middleware';
import { uploadHandler } from './uploads.controller';

export async function UploadsRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/*',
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
    uploadHandler,
  );
}
