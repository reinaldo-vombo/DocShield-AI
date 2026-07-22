import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import 'dotenv/config';
import { env } from '../conf/env';

const UPLOAD_DIR = env.UPLOAD_DIR || './uploads';

/**
 * Guarda um ficheiro localmente.
 * @param buffer - conteúdo do ficheiro
 * @param key - caminho relativo dentro de uploads/ (ex: "2026/07/uuid.pdf")
 * @returns o mesmo "key", para guardares na base de dados
 */
export async function uploadFile(buffer: Buffer, key: string): Promise<string> {
  const fullPath = path.join(UPLOAD_DIR, key);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, buffer);
  return key;
}

/**
 * Devolve o caminho absoluto no disco para um ficheiro guardado.
 */
export function getFilePath(key: string): string {
  return path.join(UPLOAD_DIR, key);
}
