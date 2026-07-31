import { JsonValue } from '../generated/prisma/internal/prismaNamespace';

export type ValidationResponse = {
  id: string;
  status: string;
  file: {
    name: string;
    mime: string;
    url: string;
    hash: string;
  };
  bank: {
    detected: string | null;
    confidence: number;
  };
  extractedFields: any;
  confidenceScore: number;
  risk: string;
  flags: JsonValue;
  duplicate: {
    isDuplicate: boolean;
    duplicateOfId: string | null;
  };
  createdAt: string;
};

export type TStorageService = {
  upload(buffer: Buffer, key: string): Promise<string>;
  getFilePath?(key: string): string;
  getFileStream?(key: string): Promise<NodeJS.ReadableStream>;
  delete(key: string): Promise<void>;
};
