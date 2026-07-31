"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadService = void 0;
const errors_1 = require("../../utils/errors");
const storage_factory_1 = require("./storage.factory");
const uploadService = async (key) => {
    try {
        const storage = (0, storage_factory_1.getStorageService)();
        const stream = await storage.getFileStream(key);
        stream.on('error', () => {
            throw new errors_1.NotFoundError('Ficheiro não encontrado.');
        });
        return stream;
    }
    catch {
        throw new errors_1.NotFoundError('Ficheiro não encontrado.');
    }
};
exports.uploadService = uploadService;
//# sourceMappingURL=uploads.service.js.map