"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudinaryStorageService = void 0;
const cloudinary_1 = require("cloudinary");
const stream_1 = require("stream");
const env_1 = require("../../conf/env");
cloudinary_1.v2.config({
    cloud_name: env_1.env.CLOUDINARY_CLOUD_NAME,
    api_key: env_1.env.CLOUDINARY_API_KEY,
    api_secret: env_1.env.CLOUDINARY_API_SECRET,
});
class CloudinaryStorageService {
    async upload(buffer, key) {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary_1.v2.uploader.upload_stream({
                public_id: key,
                resource_type: 'raw',
                folder: 'payments-files',
            }, (error, result) => {
                if (error || !result)
                    return reject(error);
                resolve(result.secure_url);
            });
            stream_1.Readable.from(buffer).pipe(uploadStream);
        });
    }
    async delete(key) {
        await cloudinary_1.v2.uploader
            .destroy(key, { resource_type: 'raw' })
            .catch(() => { });
    }
}
exports.CloudinaryStorageService = CloudinaryStorageService;
//# sourceMappingURL=cloudinary-storage.service.js.map