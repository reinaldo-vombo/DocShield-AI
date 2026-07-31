"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_key_service_js_1 = require("../modules/api/api-key.service.js");
const prisma_js_1 = require("../utils/prisma.js");
async function main() {
    const name = process.argv[2] || 'chave-de-teste';
    const rawKey = await (0, api_key_service_js_1.generateTestApiKey)(name, 100);
    console.log(`\nAPI key criada para "${name}":\n${rawKey}\n`);
    await prisma_js_1.prisma.$disconnect();
}
main();
//# sourceMappingURL=create-api-key.js.map