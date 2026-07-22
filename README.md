# DocShield AI

API que valida comprovativos de pagamento (bancos angolanos) usando IA. Recebe um PDF/imagem, identifica o banco, extrai os campos relevantes, atribui um score de confiança e guarda o histórico.

## Stack

- **Node.js + TypeScript**
- **Fastify** — servidor HTTP
- **Prisma + MySQL** — base de dados
- **Groq SDK** (`openai/gpt-oss-20b`) — extração de campos via IA, JSON mode
- **pdf-parse** — extração de texto de PDFs nativos
- **Storage local em disco** — guarda os ficheiros originais (`uploads/`)
- **google-auth-library** — login com Google no dashboard (gera API keys)
- **Zod** — validação de variáveis de ambiente e input

## Estrutura de pastas

```
comprovativo-api/
├── prisma/
│   └── schema.prisma              # modelos: Validation, ApiKey
├── src/
│   ├── config/
│   │   └── env.ts                  # única fonte de variáveis de ambiente (validadas com zod)
│   ├── generated/
│   │   └── prisma/                  # Prisma Client gerado (não editar à mão)
│   ├── middlewares/
│   │   ├── auth.middleware.ts        # valida API key (rotas de uso da API)
│   │   ├── google-auth.middleware.ts # valida idToken do Google (rota de criar API key)
│   │   └── error-handler.ts           # handler de erro global do Fastify
│   ├── modules/
│   │   ├── api-keys/
│   │   │   ├── api-key.controller.ts
│   │   │   ├── api-key.routes.ts
│   │   │   └── api-key.service.ts      # gerar/verificar keys, debitar créditos
│   │   └── validate/
│   │       ├── ai.service.ts            # chamada à Groq API, prompt de extração
│   │       ├── scoring.service.ts        # checksum IBAN + cálculo do score 0-100
│   │       ├── storage.service.ts         # grava ficheiro em uploads/
│   │       ├── validate.controller.ts
│   │       ├── validate.routes.ts
│   │       └── validate.service.ts         # orquestra tudo: upload → IA → score → grava
│   ├── scripts/
│   │   └── create-api-key.ts               # gera API key manualmente (uso local/admin)
│   ├── utils/
│   │   ├── errors.ts                        # classes de erro tipadas (AppError e subclasses)
│   │   └── prisma.ts                         # Prisma Client singleton (com adapter MariaDB)
│   └── server.ts                              # ponto de entrada: Fastify + plugins + rotas
├── uploads/                                    # ficheiros guardados localmente (gitignored)
├── .env / .env.example
├── package.json
└── tsconfig.json
```

## Variáveis de ambiente (`.env`)

```dotenv
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=comprovativo_api

GROQ_API_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

UPLOAD_DIR=./uploads
```

Todas validadas em `src/config/env.ts` — se faltar alguma, o servidor recusa arrancar e diz exatamente qual.

## Endpoints

| Método | Rota           | Auth                                               | Descrição                                             |
| ------ | -------------- | -------------------------------------------------- | ----------------------------------------------------- |
| `GET`  | `/health`      | —                                                  | Healthcheck                                           |
| `POST` | `/v1/validate` | API key (`Authorization: Bearer cva_...`)          | Upload (multipart, campo `file`) + validação completa |
| `POST` | `/v1/api-keys` | Google idToken (`Authorization: Bearer <idToken>`) | Cria API key para o email autenticado                 |

### Resposta de `POST /v1/validate`

```json
{
  "id": "uuid",
  "status": "done",
  "fileName": "comprovativo.pdf",
  "fileHash": "sha256...",
  "bankDetected": "Banco de Fomento Angola",
  "bankConfidence": "90",
  "extractedFields": {
    "montante": "10.000,00 Kz",
    "iban_destino": "AO06...",
    "data": "2024-02-08",
    "referencia": "596806739",
    "...": "..."
  },
  "confidenceScore": 78,
  "flags": ["..."],
  "isDuplicate": false
}
```

## O que já está feito ✅

**Fundação**

- [x] Setup Node.js + TypeScript + Fastify
- [x] Prisma + MySQL configurado (com driver adapter `@prisma/adapter-mariadb`, Prisma 7)
- [x] Estrutura de pastas por módulo (`config`, `middlewares`, `modules`, `utils`, `scripts`)
- [x] Variáveis de ambiente centralizadas e validadas com Zod (`config/env.ts`)

**Upload e storage**

- [x] Upload multipart de PDF (`@fastify/multipart`)
- [x] Storage local em disco (`uploads/`)
- [x] Cálculo de hash SHA-256 do ficheiro
- [x] Deteção de duplicados por hash

**IA e extração**

- [x] Extração de texto de PDF nativo (`pdf-parse`)
- [x] Integração com Groq (`openai/gpt-oss-20b`), JSON mode, prompt para bancos angolanos
- [x] Parsing e tipagem do resultado da IA (`ExtractedResult`)

**Validação e scoring**

- [x] Validação de checksum de IBAN (MOD-97)
- [x] Cálculo de score de confiança 0–100 com pesos
- [x] Geração de `flags` (alertas legíveis)

**Autenticação e API keys**

- [x] Modelo `ApiKey` ligado a `Validation`
- [x] Geração de API key com hash (SHA-256, nunca guardada em texto puro)
- [x] Middleware `requireApiKey` para proteger `/v1/validate`
- [x] Débito de créditos por validação
- [x] Login Google (`google-auth-library`) para gerar API key via dashboard (`requireGoogleAuth`)
- [x] Script local (`create-api-key.ts`) para gerar keys de teste sem precisar de login

**Tratamento de erros e proteção**

- [x] Classes de erro tipadas (`AppError` e subclasses: `UnauthorizedError`, `NotFoundError`, `UnsupportedMediaError`, `UnprocessableDocumentError`, `ExternalServiceError`, `ConflictError`, `InsufficientCreditsError`)
- [x] Error handler global (`error-handler.ts`) — trata `AppError`, erros do Prisma, ficheiro grande demais, validação
- [x] Rate limiting global por IP (`@fastify/rate-limit`)
- [x] Rate limiting por API key na rota de validação

## O que falta / roadmap 🚧

### Curto prazo

- [ ] `GET /v1/validate/:id` — consultar uma validação por ID
- [ ] `GET /v1/validations` — listar histórico com paginação/filtros, escopado por API key
- [ ] `DELETE /v1/validate/:id` — apagar validação (ficheiro + registo) — importante para privacidade
- [ ] Tratar `ZodError` explicitamente no `error-handler.ts` (hoje cai no fallback genérico)
- [ ] Suporte a **imagens** (foto do comprovativo) — usar modelo de visão da Groq (`qwen/qwen3.6-27b` ou equivalente)
- [ ] Suporte a **PDF scaneado** (sem texto extraível) — rasterizar 1ª página em imagem antes de mandar à IA

### Médio prazo

- [ ] Dashboard frontend (Vite) com login Google, mostrar API key, histórico, créditos restantes
- [ ] `GET /v1/stats` — estatísticas agregadas (validações/dia, score médio, bancos mais comuns)
- [ ] Deteção de duplicados mais robusta — comparar também por `referência + montante + iban_destino`, não só hash exato do ficheiro
- [ ] Templates por banco (layout esperado do BFA, BAI, Atlântico, etc.) para subir a fiabilidade do score
- [ ] Migrar storage local → Cloudflare R2 (ou Supabase Storage) quando for para produção
- [ ] Domínio próprio + Resend com domínio verificado, caso se volte a precisar de emails transacionais
- [ ] Planos/tiers de créditos diferentes por API key

### Longo prazo / operacional

- [ ] Documentação OpenAPI/Swagger automática (`@fastify/swagger`)
- [ ] Testes automatizados (`scoring.service.ts` e `isValidIban` são bons candidatos, são lógica pura)
- [ ] Logs estruturados / observabilidade
- [ ] Deploy (Railway/Render) + variáveis de ambiente de produção
- [ ] Webhooks — notificar o cliente quando uma validação assíncrona terminar
- [ ] Fila assíncrona (BullMQ + Redis) se o volume justificar, para não bloquear o request enquanto a IA processa

## Comandos úteis

```bash
npm run dev              # servidor com auto-reload
npm run build             # compila TypeScript
npm start                  # corre a versão compilada
npx prisma migrate dev     # aplica migrations
npx prisma studio           # UI para ver os dados
npx tsx src/scripts/create-api-key.ts "nome-da-key"   # gera API key de teste sem login
```

## Testar rapidamente

```bash
# gerar uma key de teste
npx tsx src/scripts/create-api-key.ts "teste-local"

# validar um comprovativo
curl -X POST http://localhost:5000/v1/validate \
  -H "Authorization: Bearer cva_xxxxxxxx" \
  -F "file=@caminho/para/comprovativo.pdf"
```
