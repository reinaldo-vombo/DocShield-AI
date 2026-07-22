import { generateTestApiKey } from '../modules/api/api-key.service.js';
import { prisma } from '../utils/prisma.js';

async function main() {
  const name = process.argv[2] || 'chave-de-teste';

  const rawKey = await generateTestApiKey(name, 100);

  console.log(`\nAPI key criada para "${name}":\n${rawKey}\n`);

  await prisma.$disconnect();
}

main();
