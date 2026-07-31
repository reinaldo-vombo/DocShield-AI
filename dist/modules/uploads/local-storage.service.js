"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalStorageService = void 0;
const promises_1 = require("fs/promises");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const env_1 = require("../../conf/env");
const UPLOAD_DIR = env_1.env.UPLOAD_DIR || './uploads';
class LocalStorageService {
    async upload(buffer, key) {
        const fullPath = path_1.default.join(UPLOAD_DIR, key);
        await (0, promises_1.mkdir)(path_1.default.dirname(fullPath), { recursive: true });
        await (0, promises_1.writeFile)(fullPath, buffer);
        return key;
    }
    getFilePath(key) {
        return path_1.default.join(UPLOAD_DIR, key);
    }
    async getFileStream(key) {
        return (0, fs_1.createReadStream)(this.getFilePath(key));
    }
    async delete(key) {
        await (0, promises_1.unlink)(this.getFilePath(key)).catch(() => { });
    }
}
exports.LocalStorageService = LocalStorageService;
//# sourceMappingURL=local-storage.service.js.map