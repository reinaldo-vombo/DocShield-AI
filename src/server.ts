import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import { env } from './conf/env';
import rateLimit from '@fastify/rate-limit';
import { errorHandler } from './middlewares/error-handler';
import routes from './routes';
import fastifyStatic from '@fastify/static';
import path from 'path';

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
  fastify.register(fastifyStatic, {
    root: path.join(__dirname, '..', 'uploads'), // ajusta para o UPLOAD_DIR real
    prefix: '/uploads/',
    decorateReply: false,
  });

  fastify.get('/health', async () => {
    return { status: 'ok' };
  });

  await fastify.register(routes, {
    prefix: '/api/v1',
  });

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
