import { LocalStorageService } from './local-storage.service';
import { CloudinaryStorageService } from './cloudinary-storage.service';
import { TStorageService } from '../../types';
import { env } from '../../conf/env';

let instance: TStorageService | null = null;

export function getStorageService(): TStorageService {
  if (instance) return instance;

  instance =
    env.NODE_ENV === 'production'
      ? new CloudinaryStorageService()
      : new LocalStorageService();

  return instance;
}
