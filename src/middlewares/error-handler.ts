import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import MultipartError from '@fastify/multipart';
import { AppError } from '../utils/errors.js';
import { Prisma } from '../generated/prisma/client.js';

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  request.log.error(error);

  if (error instanceof AppError) {
    return reply.code(error.statusCode).send({
      error: error.code,
      message: error.message,
    });
  }

  if (
    error instanceof MultipartError ||
    (error as FastifyError).code === 'FST_REQ_FILE_TOO_LARGE'
  ) {
    return reply.code(413).send({
      error: 'FILE_TOO_LARGE',
      message: 'O ficheiro excede o tamanho máximo permitido (15MB).',
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return reply.code(409).send({
        error: 'CONFLICT',
        message: 'Já existe um registo com esses dados.',
      });
    }
    return reply.code(500).send({
      error: 'DATABASE_ERROR',
      message: 'Erro ao aceder à base de dados.',
    });
  }

  if ((error as FastifyError).validation) {
    return reply.code(400).send({
      error: 'VALIDATION_ERROR',
      message: error.message,
    });
  }

  return reply.code(500).send({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Ocorreu um erro inesperado. Tenta novamente mais tarde.',
  });
}
