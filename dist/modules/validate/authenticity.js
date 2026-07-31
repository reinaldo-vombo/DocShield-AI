"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractPdfMetadata = extractPdfMetadata;
exports.extractFonts = extractFonts;
exports.calculateAuthenticityFlags = calculateAuthenticityFlags;
const pdf_lib_1 = require("pdf-lib");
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
async function extractPdfMetadata(buffer) {
    const pdfDoc = await pdf_lib_1.PDFDocument.load(buffer, { ignoreEncryption: true });
    return {
        producer: pdfDoc.getProducer() || null,
        creator: pdfDoc.getCreator() || null,
        creationDate: pdfDoc.getCreationDate() || null,
        modificationDate: pdfDoc.getModificationDate() || null,
    };
}
function extractFonts(buffer) {
    const raw = buffer.toString('latin1');
    const matches = [...raw.matchAll(/\/BaseFont\s*\/([A-Za-z0-9+\-,]+)/g)];
    return [...new Set(matches.map((m) => m[1]))];
}
function calculateAuthenticityFlags({ extractedTextLength, metadata, }) {
    const flags = [];
    let penalty = 0;
    // 1. texto extraível
    if (extractedTextLength < 30) {
        flags.push('Documento não contém texto nativo extraível (possível imagem/scan).');
        penalty += 20;
    }
    // 2. producer/creator suspeitos
    const producerLower = (metadata.producer ?? '').toLowerCase();
    const creatorLower = (metadata.creator ?? '').toLowerCase();
    const isSuspicious = SUSPICIOUS_PRODUCERS.some((s) => producerLower.includes(s) || creatorLower.includes(s));
    if (isSuspicious) {
        flags.push('Metadados do ficheiro indicam edição por software de terceiros.');
        penalty += 30;
    }
    // 3. modificado após criação
    if (metadata.creationDate &&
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
    let risk = 'low';
    if (penalty >= 40)
        risk = 'high';
    else if (penalty >= 15)
        risk = 'medium';
    return { risk, flags, penalty };
}
//# sourceMappingURL=authenticity.js.map