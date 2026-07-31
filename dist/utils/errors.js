"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InsufficientCreditsError = exports.ExternalServiceError = exports.UnprocessableDocumentError = exports.UnsupportedMediaError = exports.NotFoundError = exports.ConflictError = exports.UnauthorizedError = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    constructor(message, statusCode, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = this.constructor.name;
    }
}
exports.AppError = AppError;
class UnauthorizedError extends AppError {
    constructor(message = 'Não autorizado.') {
        super(message, 401, 'UNAUTHORIZED');
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ConflictError extends AppError {
    constructor(message = 'Conflito encontrado.') {
        super(message, 409, 'CONFLICT');
    }
}
exports.ConflictError = ConflictError;
class NotFoundError extends AppError {
    constructor(message = 'Recurso não encontrado.') {
        super(message, 404, 'NOT_FOUND');
    }
}
exports.NotFoundError = NotFoundError;
class UnsupportedMediaError extends AppError {
    constructor(message = 'Tipo de ficheiro não suportado.') {
        super(message, 415, 'UNSUPPORTED_MEDIA_TYPE');
    }
}
exports.UnsupportedMediaError = UnsupportedMediaError;
class UnprocessableDocumentError extends AppError {
    constructor(message = 'Não foi possível processar o documento.') {
        super(message, 422, 'UNPROCESSABLE_DOCUMENT');
    }
}
exports.UnprocessableDocumentError = UnprocessableDocumentError;
class ExternalServiceError extends AppError {
    constructor(message = 'Falha ao comunicar com um serviço externo.') {
        super(message, 502, 'EXTERNAL_SERVICE_ERROR');
    }
}
exports.ExternalServiceError = ExternalServiceError;
class InsufficientCreditsError extends AppError {
    constructor(message = 'Créditos esgotados.') {
        super(message, 402, 'INSUFFICIENT_CREDITS');
    }
}
exports.InsufficientCreditsError = InsufficientCreditsError;
//# sourceMappingURL=errors.js.map