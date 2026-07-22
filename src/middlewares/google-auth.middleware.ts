import type { FastifyRequest, FastifyReply } from 'fastify';
import { OAuth2Client } from 'google-auth-library';
import { UnauthorizedError } from '../utils/errors.js';
import { env } from '../conf/env.js';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

declare module 'fastify' {
  interface FastifyRequest {
    googleUser?: { email: string; name: string };
  }
}

export async function requireGoogleAuth(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Falta o token de autenticação do Google.');
  }

  const idToken = authHeader.replace('Bearer ', '').trim();

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.email || !payload.email_verified) {
      throw new UnauthorizedError('Email do Google não verificado.');
    }

    request.googleUser = {
      email: payload.email,
      name: payload.name ?? payload.email.split('@')[0],
    };
  } catch {
    throw new UnauthorizedError('Token do Google inválido ou expirado.');
  }
}
