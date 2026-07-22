import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import { validationRoutes } from './modules/validate/validate.routes';
import { env } from './conf/env';
import rateLimit from '@fastify/rate-limit';
import { errorHandler } from './middlewares/error-handler';
import { apiKeyRoutes } from './modules/api/api-key.routes';

const fastify = Fastify();

async function start() {
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await fastify.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  });

  fastify.get('/health', async () => {
    return { status: 'ok' };
  });

  await fastify.register(validationRoutes);
  await fastify.register(apiKeyRoutes);

  fastify.setErrorHandler(errorHandler);

  const port = Number(env.PORT) || 3000;

  try {
    await fastify.listen({
      port,
      host: '0.0.0.0',
    });

    console.log(`Servidor está rodando em http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
