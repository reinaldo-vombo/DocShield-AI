"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStorageService = getStorageService;
const local_storage_service_1 = require("./local-storage.service");
const cloudinary_storage_service_1 = require("./cloudinary-storage.service");
const env_1 = require("../../conf/env");
let instance = null;
function getStorageService() {
    if (instance)
        return instance;
    instance =
        env_1.env.NODE_ENV === 'production'
            ? new cloudinary_storage_service_1.CloudinaryStorageService()
            : new local_storage_service_1.LocalStorageService();
    return instance;
}
//# sourceMappingURL=storage.factory.js.map