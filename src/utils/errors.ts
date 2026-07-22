export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = this.constructor.name;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Não autorizado.') {
    super(message, 401, 'UNAUTHORIZED');
  }
}
export class ConflictError extends AppError {
  constructor(message = 'Conflito encontrado.') {
    super(message, 409, 'CONFLICT');
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Recurso não encontrado.') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class UnsupportedMediaError extends AppError {
  constructor(message = 'Tipo de ficheiro não suportado.') {
    super(message, 415, 'UNSUPPORTED_MEDIA_TYPE');
  }
}

export class UnprocessableDocumentError extends AppError {
  constructor(message = 'Não foi possível processar o documento.') {
    super(message, 422, 'UNPROCESSABLE_DOCUMENT');
  }
}

export class ExternalServiceError extends AppError {
  constructor(message = 'Falha ao comunicar com um serviço externo.') {
    super(message, 502, 'EXTERNAL_SERVICE_ERROR');
  }
}

export class InsufficientCreditsError extends AppError {
  constructor(message = 'Créditos esgotados.') {
    super(message, 402, 'INSUFFICIENT_CREDITS');
  }
}
