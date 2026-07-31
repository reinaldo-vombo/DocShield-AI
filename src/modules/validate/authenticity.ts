import { PDFDocument } from 'pdf-lib';

const SUSPICIOUS_PRODUCERS = [
  'adobe acrobat',
  'photoshop',
  'canva',
  'ilovepdf',
  'smallpdf',
  'microsoft word',
  'google docs',
  'sejda',
];

export interface PdfMetadata {
  producer: string | null;
  creator: string | null;
  creationDate: Date | null;
  modificationDate: Date | null;
}

export async function extractPdfMetadata(buffer: Buffer): Promise<PdfMetadata> {
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });

  return {
    producer: pdfDoc.getProducer() || null,
    creator: pdfDoc.getCreator() || null,
    creationDate: pdfDoc.getCreationDate() || null,
    modificationDate: pdfDoc.getModificationDate() || null,
  };
}

export function extractFonts(buffer: Buffer): string[] {
  const raw = buffer.toString('latin1');
  const matches = [...raw.matchAll(/\/BaseFont\s*\/([A-Za-z0-9+\-,]+)/g)];
  return [...new Set(matches.map((m) => m[1]))];
}

export interface AuthenticityInput {
  extractedTextLength: number;
  metadata: PdfMetadata;
}

export interface AuthenticityResult {
  risk: 'low' | 'medium' | 'high';
  flags: string[];
  penalty: number; // quanto subtrair do score final
}

export function calculateAuthenticityFlags({
  extractedTextLength,
  metadata,
}: AuthenticityInput): AuthenticityResult {
  const flags: string[] = [];
  let penalty = 0;

  // 1. texto extraível
  if (extractedTextLength < 30) {
    flags.push(
      'Documento não contém texto nativo extraível (possível imagem/scan).',
    );
    penalty += 20;
  }

  // 2. producer/creator suspeitos
  const producerLower = (metadata.producer ?? '').toLowerCase();
  const creatorLower = (metadata.creator ?? '').toLowerCase();
  const isSuspicious = SUSPICIOUS_PRODUCERS.some(
    (s) => producerLower.includes(s) || creatorLower.includes(s),
  );
  if (isSuspicious) {
    flags.push(
      'Metadados do ficheiro indicam edição por software de terceiros.',
    );
    penalty += 30;
  }

  // 3. modificado após criação
  if (
    metadata.creationDate &&
    metadata.modificationDate &&
    metadata.modificationDate.getTime() > metadata.creationDate.getTime() + 1000 // margem de 1s
  ) {
    flags.push('Ficheiro foi modificado após a criação original.');
    penalty += 20;
  }

  // 4. sem metadados nenhuns (também pode ser suspeito, dependendo do banco)
  if (!metadata.producer && !metadata.creator) {
    flags.push('Documento não possui metadados de origem.');
    penalty += 10;
  }

  let risk: 'low' | 'medium' | 'high' = 'low';
  if (penalty >= 40) risk = 'high';
  else if (penalty >= 15) risk = 'medium';

  return { risk, flags, penalty };
}
