import { Validation } from '../generated/prisma/client';
import { ValidationResponse } from '../types';

function parseAmount(value: string | null | undefined): number | null {
  if (!value) return null;
  let cleaned = value.replace(/[^\d.,]/g, '').trim();

  if (!cleaned) return null;

  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  if (hasComma && hasDot) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (hasComma && !hasDot) {
    cleaned = cleaned.replace(',', '.');
  } else if (hasDot) {
    const parts = cleaned.split('.');

    const lastPart = parts[parts.length - 1];

    if (lastPart.length !== 2) {
      cleaned = cleaned.replace(/\./g, '');
    }
  }

  const parsed = Number(cleaned);
  return isNaN(parsed) ? null : parsed;
}

export function formatValidationResponse(
  validation: Validation,
): ValidationResponse {
  const fields = validation.extractedFields as Record<string, string | null>;

  return {
    id: validation.id,
    status: validation.status,
    file: {
      name: validation.fileName,
      mime: validation.fileMime,
      url: validation.fileKey,
      hash: validation.fileHash,
    },
    bank: {
      detected: validation.bankDetected,
      confidence: Number(validation.bankConfidence),
    },
    extractedFields: {
      ...fields,
      amount: parseAmount(fields.amount),
      transactionDate: fields.transactionDate
        ? new Date(fields.transactionDate).toISOString()
        : null,
    },
    risk: validation.authenticityRisk,
    confidenceScore: Number(validation.confidenceScore),
    flags: validation.flags,
    duplicate: {
      isDuplicate: validation.isDuplicate,
      duplicateOfId: validation.duplicateOfId,
    },
    createdAt: new Date(validation.createdAt).toISOString(),
  };
}
