/**
 * Valida o checksum de um IBAN (algoritmo MOD-97, ISO 13616).
 * IBAN angolano: AO06 + 21 dígitos.
 */
export function isValidIban(iban: string | null): boolean | null {
  if (!iban) return null;
  const clean = iban.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(clean)) return false;

  const rearranged = clean.slice(4) + clean.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) =>
    (c.charCodeAt(0) - 55).toString(),
  );

  let remainder = numeric;
  while (remainder.length > 2) {
    const block = remainder.slice(0, 9);
    remainder =
      (parseInt(block, 10) % 97).toString() + remainder.slice(block.length);
  }
  return parseInt(remainder, 10) % 97 === 1;
}

interface ScoreInput {
  bankConfidence: number;
  extractedFields: Record<string, string | null>;
  ibanValid: boolean | null;
  isDuplicate: boolean;
}

interface ScoreResult {
  score: number;
  flags: string[];
}

export function calculateScore({
  bankConfidence,
  extractedFields,
  ibanValid,
  isDuplicate,
}: ScoreInput): ScoreResult {
  const flags: string[] = [];
  let score = 0;

  score += (bankConfidence / 100) * 25;

  const camposObrigatorios = ['montante', 'iban_destino', 'data', 'referencia'];
  const preenchidos = camposObrigatorios.filter(
    (c) => extractedFields?.[c],
  ).length;
  score += (preenchidos / camposObrigatorios.length) * 35;
  if (preenchidos < camposObrigatorios.length) {
    flags.push(
      'Um ou mais campos obrigatórios não foram identificados no documento.',
    );
  }

  if (ibanValid === true) {
    score += 25;
  } else if (ibanValid === false) {
    flags.push('IBAN de destino com dígito de controlo inválido.');
  } else {
    flags.push('IBAN de destino não foi identificado no documento.');
  }

  if (isDuplicate) {
    flags.push(
      'Este comprovativo (ou um idêntico) já foi submetido anteriormente.',
    );
  } else {
    score += 15;
  }

  return { score: Math.round(Math.min(score, 100)), flags };
}
