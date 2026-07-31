"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
require("dotenv/config"); // única vez que isto aparece em todo o projeto
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z
        .enum(['development', 'test', 'production'])
        .default('development'),
    PORT: zod_1.z.coerce.number().default(3000),
    DB_HOST: zod_1.z.string().min(1),
    DB_PORT: zod_1.z.coerce.number().default(3306),
    DB_USER: zod_1.z.string().min(1),
    DB_PASSWORD: zod_1.z.string(),
    DB_NAME: zod_1.z.string().min(1),
    CLOUDINARY_CLOUD_NAME: zod_1.z.string(),
    CLOUDINARY_API_KEY: zod_1.z.string(),
    CLOUDINARY_API_SECRET: zod_1.z.string(),
    GROQ_API_KEY: zod_1.z.string().min(1, 'GROQ_API_KEY é obrigatória'),
    GOOGLE_CLIENT_ID: zod_1.z.string().min(1, 'GOOGLE_CLIENT_ID é obrigatória'),
    UPLOAD_DIR: zod_1.z.string().default('./uploads'),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('❌ Variáveis de ambiente inválidas ou em falta:');
    console.error(parsed.error);
    process.exit(1);
}
exports.env = parsed.data;
//# sourceMappingURL=env.js.map