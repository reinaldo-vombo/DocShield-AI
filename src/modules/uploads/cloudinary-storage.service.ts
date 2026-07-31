import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import { env } from '../../conf/env';
import { TStorageService } from '../../types';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export class CloudinaryStorageService implements TStorageService {
  async upload(buffer: Buffer, key: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          public_id: key,
          resource_type: 'raw',
          folder: 'payments-files',
        },
        (error, result) => {
          if (error || !result) return reject(error);
          resolve(result.secure_url);
        },
      );

      Readable.from(buffer).pipe(uploadStream);
    });
  }

  async delete(key: string): Promise<void> {
    await cloudinary.uploader
      .destroy(key, { resource_type: 'raw' })
      .catch(() => {});
  }
}
