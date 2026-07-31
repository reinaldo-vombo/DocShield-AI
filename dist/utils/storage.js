"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFile = uploadFile;
exports.getFilePath = getFilePath;
const promises_1 = require("fs/promises");
const path_1 = __importDefault(require("path"));
require("dotenv/config");
const env_1 = require("../conf/env");
const UPLOAD_DIR = env_1.env.UPLOAD_DIR || './uploads';
/**
 * Guarda um ficheiro localmente.
 * @param buffer - conteúdo do ficheiro
 * @param key - caminho relativo dentro de uploads/ (ex: "2026/07/uuid.pdf")
 * @returns o mesmo "key", para guardares na base de dados
 */
async function uploadFile(buffer, key) {
    const fullPath = path_1.default.join(UPLOAD_DIR, key);
    await (0, promises_1.mkdir)(path_1.default.dirname(fullPath), { recursive: true });
    await (0, promises_1.writeFile)(fullPath, buffer);
    return key;
}
/**
 * Devolve o caminho absoluto no disco para um ficheiro guardado.
 */
function getFilePath(key) {
    return path_1.default.join(UPLOAD_DIR, key);
}
//# sourceMappingURL=storage.js.map