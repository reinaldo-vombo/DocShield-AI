import { writeFile, mkdir, unlink } from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import { env } from '../../conf/env';
import { TStorageService } from '../../types';

const UPLOAD_DIR = env.UPLOAD_DIR || './uploads';

export class LocalStorageService implements TStorageService {
  async upload(buffer: Buffer, key: string): Promise<string> {
    const fullPath = path.join(UPLOAD_DIR, key);
    await mkdir(path.dirname(fullPath), { recursive: true });
    await writeFile(fullPath, buffer);
    return key;
  }

  getFilePath(key: string): string {
    return path.join(UPLOAD_DIR, key);
  }

  async getFileStream(key: string): Promise<NodeJS.ReadableStream> {
    return createReadStream(this.getFilePath(key));
  }

  async delete(key: string): Promise<void> {
    await unlink(this.getFilePath(key)).catch(() => {});
  }
}
