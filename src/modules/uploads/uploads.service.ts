import { NotFoundError } from '../../utils/errors';
import { getStorageService } from './storage.factory';

export const uploadService = async (key: string) => {
  try {
    const storage = getStorageService();

    const stream = await storage.getFileStream!(key);

    stream.on('error', () => {
      throw new NotFoundError('Ficheiro não encontrado.');
    });

    return stream;
  } catch {
    throw new NotFoundError('Ficheiro não encontrado.');
  }
};
