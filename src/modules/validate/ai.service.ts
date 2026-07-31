import Groq from 'groq-sdk';
import { env } from '../../conf/env';

const groq = new Groq({ apiKey: env.GROQ_API_KEY });

const SYSTEM_PROMPT = `Você é um sistema especializado em analisar comprovativos de pagamento de bancos angolanos
(BFA, BAI, Banco Atlântico, Millennium Atlântico, BIC, Standard Bank, entre outros).

Dado o texto extraído de um comprovativo, devolva APENAS um objeto JSON válido,
sem nenhum texto adicional, sem markdown, seguindo exatamente este formato:

{
  "banco_detectado": "string ou null",
  "confianca_banco": 0.0,
  "fields": {
    "amount": "string ou null",
    "currency": "string ou null",
    "senderAccount": "string ou null",
    "receiverAccount": "string ou null",
    "senderName": "string ou null",
    "receiverName": "string ou null",
    "transactionDate": "string ou null (formato YYYY-MM-DD)",
    "transactionTime": "string ou null",
    "reference": "string ou null"
  },
  "observacoes": ["lista de qualquer coisa estranha ou ilegível que tenha notado"]
}

Se não conseguir identificar um campo com confiança, use null. Não invente valores.`;

export interface ExtractedResult {
  banco_detectado: string | null;
  confianca_banco: number;
  fields: {
    amount: string | null;
    currency: string | null;
    senderAccount: string | null;
    receiverAccount: string | null;
    senderName: string | null;
    receiverName: string | null;
    transactionDate: string | null;
    transactionTime: string | null;
    reference: string | null;
  };
  observacoes: string[];
}

export async function extractFieldsFromText(
  text: string,
): Promise<ExtractedResult> {
  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Texto extraído do documento:\n\n${text}\n\nAnalise e devolva o JSON conforme instruído.`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });

  const raw = completion.choices[0]?.message?.content?.trim() ?? '';

  try {
    return JSON.parse(raw) as ExtractedResult;
  } catch {
    throw new Error(
      `Resposta da IA não é um JSON válido: ${raw.slice(0, 300)}`,
    );
  }
}
