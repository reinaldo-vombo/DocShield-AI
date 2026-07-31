import { FastifyReply, FastifyRequest } from 'fastify';
import { uploadService } from './uploads.service';
import { prisma } from '../../utils/prisma';
import { NotFoundError } from '../../utils/errors';

export async function uploadHandler(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const key = (request.params as any)['*'];
  const validation = await prisma.validation.findFirst({
    where: { fileKey: key },
  });

  if (!validation) {
    throw new NotFoundError('Ficheiro não encontrado.');
  }

  const result = await uploadService(key);

  reply.header('Content-Type', validation.fileMime);
  reply.header(
    'Content-Disposition',
    `inline; filename="${validation.fileName}"`,
  );

  reply.header('Content-Type', 'application/pdf');
  return reply.send(result);
}
