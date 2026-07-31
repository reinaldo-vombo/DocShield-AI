"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createValidation = createValidation;
const crypto_1 = __importDefault(require("crypto"));
const pdf_parse_1 = require("pdf-parse");
const prisma_js_1 = require("../../utils/prisma.js");
const api_key_service_js_1 = require("../api/api-key.service.js");
const errors_js_1 = require("../../utils/errors.js");
const ai_service_js_1 = require("./ai.service.js");
const scoring_service_js_1 = require("./scoring.service.js");
const storage_factory_js_1 = require("../uploads/storage.factory.js");
const authenticity_js_1 = require("./authenticity.js");
async function createValidation(buffer, fileName, mime, apiKeyId) {
    const fileHash = crypto_1.default.createHash('sha256').update(buffer).digest('hex');
    const existing = await prisma_js_1.prisma.validation.findFirst({ where: { fileHash } });
    // Por agora só tratamos PDF com texto extraível (nativo)
    if (mime !== 'application/pdf') {
        throw new errors_js_1.UnsupportedMediaError('Formato de ficheiro não suportado. Envie um documento PDF válido.');
    }
    const parser = new pdf_parse_1.PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    if (!result.text || result.text.trim().length < 30) {
        throw new errors_js_1.UnprocessableDocumentError('Não foi possível extrair o conteúdo do documento. Verifique se o PDF é válido e contém texto legível.');
    }
    let aiResult;
    try {
        aiResult = await (0, ai_service_js_1.extractFieldsFromText)(result.text);
    }
    catch (err) {
        throw new errors_js_1.ExternalServiceError('Não foi possível comunicar com o serviço de IA.');
    }
    const isDuplicate = !!existing;
    const ibanValid = (0, scoring_service_js_1.isValidIban)(aiResult.fields.receiverAccount);
    const metadata = await (0, authenticity_js_1.extractPdfMetadata)(buffer);
    const authenticity = (0, authenticity_js_1.calculateAuthenticityFlags)({
        extractedTextLength: result.text.trim().length,
        metadata,
    });
    const { score, flags } = (0, scoring_service_js_1.calculateScore)({
        bankConfidence: aiResult.confianca_banco * 100,
        extractedFields: aiResult.fields,
        ibanValid,
        isDuplicate,
    });
    const finalScore = Math.max(0, score - authenticity.penalty);
    const allFlags = [...flags, ...authenticity.flags];
    const dateFolder = new Date().toISOString().slice(0, 7);
    const key = `${dateFolder}/${crypto_1.default.randomUUID()}-${fileName}`;
    const storage = (0, storage_factory_js_1.getStorageService)();
    const stored = await storage.upload(buffer, key);
    const validation = await prisma_js_1.prisma.validation.create({
        data: {
            fileName,
            fileHash,
            fileKey: stored,
            fileMime: mime,
            isDuplicate,
            duplicateOfId: existing?.id ?? null,
            status: 'done',
            bankDetected: aiResult.banco_detectado,
            bankConfidence: aiResult.confianca_banco * 100,
            extractedFields: aiResult.fields,
            confidenceScore: finalScore,
            flags: allFlags,
            authenticityRisk: authenticity.risk,
        },
    });
    await (0, api_key_service_js_1.consumeCredit)(apiKeyId);
    return validation;
}
//# sourceMappingURL=validate.service.js.map