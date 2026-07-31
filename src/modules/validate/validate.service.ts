import crypto from 'crypto';
import { PDFParse } from 'pdf-parse';
import { prisma } from '../../utils/prisma.js';
import { consumeCredit } from '../api/api-key.service.js';
import {
  ExternalServiceError,
  UnprocessableDocumentError,
  UnsupportedMediaError,
} from '../../utils/errors.js';
import { extractFieldsFromText } from './ai.service.js';
import { calculateScore, isValidIban } from './scoring.service.js';
import { getStorageService } from '../uploads/storage.factory.js';
import {
  calculateAuthenticityFlags,
  extractPdfMetadata,
} from './authenticity.js';

export async function createValidation(
  buffer: Buffer,
  fileName: string,
  mime: string,
  apiKeyId: string,
) {
  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');

  const existing = await prisma.validation.findFirst({ where: { fileHash } });

  // Por agora só tratamos PDF com texto extraível (nativo)
  if (mime !== 'application/pdf') {
    throw new UnsupportedMediaError(
      'Formato de ficheiro não suportado. Envie um documento PDF válido.',
    );
  }

  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  await parser.destroy();

  if (!result.text || result.text.trim().length < 30) {
    throw new UnprocessableDocumentError(
      'Não foi possível extrair o conteúdo do documento. Verifique se o PDF é válido e contém texto legível.',
    );
  }

  let aiResult;
  try {
    aiResult = await extractFieldsFromText(result.text);
  } catch (err) {
    throw new ExternalServiceError(
      'Não foi possível comunicar com o serviço de IA.',
    );
  }
  const isDuplicate = !!existing;

  const ibanValid = isValidIban(aiResult.fields.receiverAccount);

  const metadata = await extractPdfMetadata(buffer);
  const authenticity = calculateAuthenticityFlags({
    extractedTextLength: result.text.trim().length,
    metadata,
  });

  const { score, flags } = calculateScore({
    bankConfidence: aiResult.confianca_banco * 100,
    extractedFields: aiResult.fields,
    ibanValid,
    isDuplicate,
  });

  const finalScore = Math.max(0, score - authenticity.penalty);
  const allFlags = [...flags, ...authenticity.flags];

  const dateFolder = new Date().toISOString().slice(0, 7);
  const key = `${dateFolder}/${crypto.randomUUID()}-${fileName}`;

  const storage = getStorageService();
  const stored = await storage.upload(buffer, key);

  const validation = await prisma.validation.create({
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

  await consumeCredit(apiKeyId);

  return validation;
}
