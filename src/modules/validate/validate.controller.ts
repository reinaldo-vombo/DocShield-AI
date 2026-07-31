import type { FastifyRequest, FastifyReply } from 'fastify';
import { createValidation } from './validate.service';
import { NotFoundError } from '../../utils/errors';
import { formatValidationResponse } from '../../utils/request-formater';

export async function uploadValidationHandler(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const file = await request.file();

  if (!file) {
    throw new NotFoundError('Nenhum ficheiro enviado. Usa o campo "file".');
  }

  const buffer = await file.toBuffer();
  const validation = await createValidation(
    buffer,
    file.filename,
    file.mimetype,
    request.apiKeyId!,
  );

  return reply.send(formatValidationResponse(validation));
}
