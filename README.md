# PayFlow Demo — Plataforma de demonstração de pagamentos (Sandbox)

Aplicação Full Stack de demonstração de pagamentos integrada ao gateway **Pagsmile** em ambiente de **Sandbox**. Permite informar os dados de uma compra fictícia, solicitar a criação de um pagamento (Pix) e acompanhar o status da transação, com persistência local do histórico. O adaptador do gateway Juntos Se Faz também está disponível como alternativa (requer token de staging pago).

> ⚠️ Ambiente de testes: nenhuma transação financeira real é realizada. Todos os resultados são simulados pelo gateway.

## 1. Objetivo da aplicação

Demonstrar, de ponta a ponta, o fluxo de criação e consulta de pagamentos integrando uma API própria a um gateway externo em Sandbox, com validação de dados, persistência local, tratamento de erros e interface responsiva.

## 2. Funcionalidades implementadas

- Página inicial com resumo e aviso de ambiente Sandbox.
- Formulário para iniciar uma transação (nome, e-mail, descrição, valor, método).
- Criação de pagamento via API própria, que chama o gateway Sandbox.
- Persistência local da solicitação e da resposta recebida.
- Tela de detalhes com ID interno, ID externo, valor, método, status, data, QR Code PIX e resposta técnica.
- Exibição visual do QR Code PIX (imagem base64 retornada pelo gateway) e código copiável.
- Histórico de pagamentos ordenado do mais recente ao mais antigo.
- Consulta/atualização de status via endpoint `refresh` (quando suportado).
- Tratamento de erros e feedback visual (sucesso, pendente, recusado/falha, sem resultados, erro de conexão).
- Aviso explícito de simulação quando o gateway retorna `simulated: true`.

## 3. Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript |
| Front-end | React 19 + Vite |
| Rotas front-end | React Router |
| Estilo | CSS (responsivo) |
| Back-end | Node.js + Express 5 |
| Validação | Zod |
| Banco de dados | SQLite |
| ORM | Prisma 6 |
| Requisições HTTP | Axios (back-end) / Fetch (front-end) |
| Variáveis de ambiente | dotenv |
| Testes | Vitest + Supertest (back) / Vitest + Testing Library (front) |
| Qualidade | ESLint / oxlint |

## 4. Arquitetura resumida

```
[ React + Vite ]  --HTTP/JSON-->  [ Express API ]
                                      |
                                      +--> Validação (Zod)
                                      +--> Serviço de pagamentos
                                      |        |
                                      |        v
                                      |   Adaptador Pagsmile (ou Juntos Se Faz)
                                      |        |
                                      |        v
                                      |   Gateway Sandbox
                                      |
                                      v
                              [ Prisma ORM -> SQLite ]
```

- Chamadas ao gateway saem apenas do back-end; o token nunca vai ao navegador.
- O adaptador de gateway isola URL, autenticação, payloads e respostas.
- O banco local é a fonte do histórico (o Sandbox não persiste recursos).

## 5. Pré-requisitos

- Node.js LTS (testado em v24)
- npm
- Git
- (Opcional) credenciais de produção do Pagsmile para uso real

## 6. Instalação e execução local

```bash
# 1. Clonar o repositório
git clone https://github.com/Fbgg2k/Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-.git
cd Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-

# 2. Back-end
cd server
npm install
cp .env.example .env
# As credenciais de teste do Pagsmile já estão no .env.example (sandbox gratuito)
npx prisma migrate dev --name init
npm run dev
# API em http://localhost:3001

# 3. Front-end (em outro terminal)
cd ../client
npm install
cp .env.example .env
npm run dev
# App em http://localhost:5173
```

Atalhos a partir da raiz:

```bash
npm run dev:server
npm run dev:client
```

### Execução com Docker (opcional)

```bash
docker compose up --build
```

- Front-end: http://localhost:8080
- Back-end: http://localhost:3001

## 7. Variáveis de ambiente

### `server/.env`

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"

PAYMENT_GATEWAY=pagsmile
PAGSMILE_BASE_URL=https://gateway-test.pagsmile.com
PAGSMILE_APP_ID=16258292145316638
PAGSMILE_SECURITY_KEY=Pagsmile_sk_d501d5dcd5298d97c06e3b28b069fcff7459f6673b21c11ea6743908396d9615

# Opcional: Juntos Se Faz (requer token de staging pago; não recomendado)
JUNTOS_SE_FAZ_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
JUNTOS_SE_FAZ_TOKEN=
```

### `client/.env`

```env
VITE_API_URL=http://localhost:3001/api
```

O `server/.env.example` está versionado com as credenciais de teste públicas do sandbox do Pagsmile (sem taxa). Nunca versione `.env` com credenciais de produção, banco local ou `node_modules`.

## 8. Gateway escolhido e ambiente

- **Gateway:** Pagsmile
- **Ambiente:** Sandbox (operações simuladas, sem transações reais)
- **Base URL:** `https://gateway-test.pagsmile.com`
- **Autenticação:** `Authorization: Basic Base64(app_id:security_key)`
- **Método principal:** PIX (QR Code retornado pelo gateway)

Um adaptador alternativo para o gateway **Juntos Se Faz** está disponível (`JuntosSeFazGateway`), ativável via `PAYMENT_GATEWAY=juntos-se-faz`, mas requer um token de staging pago (não recomendado).

### Explicação da integração

1. O front-end envia os dados do formulário para `POST /api/payments`.
2. O back-end valida o payload com Zod, normaliza o valor para centavos inteiros e cria um registro local com status `PENDING`.
3. O adaptador `PagsmileGateway` envia `POST /trade/pay` ao gateway com `app_id`, `timestamp`, `out_trade_no` (referência), `method` (PIX), `order_currency`, `order_amount`, `subject`, `content`, `notify_url`, `buyer_id`, `customer` e `address`.
4. A resposta do gateway (status `PROCESSING`, `trade_no`, `qr_code`, `qr_code_url`, `pay_url`) é persistida em `gatewayResponse`.
5. O status é mapeado para o vocabulário interno (`PENDING`, `APPROVED`, `DECLINED`, `FAILED`, ...).
6. `GET /api/payments` e `GET /api/payments/:id` leem do banco local.
7. `POST /api/payments/:id/refresh` consulta `POST /trade/query` no gateway (por `trade_no`) e atualiza o status local.

A integração real foi validada com as credenciais de teste públicas do Pagsmile (sandbox gratuito). O QR Code retornado é exibido na resposta técnica da transação.

## 9. Endpoints da API própria

Base: `http://localhost:3001/api`

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Verifica se a API está ativa |
| POST | `/payments` | Valida e solicita criação de pagamento |
| GET | `/payments` | Lista pagamentos locais (mais recentes primeiro) |
| GET | `/payments/:id` | Consulta pagamento pelo ID interno |
| POST | `/payments/:id/refresh` | Consulta o gateway e atualiza o status local |
| POST | `/webhooks/pagsmile` | Recebe notificações de status do Pagsmile |

### Exemplo de requisição `POST /api/payments`

```json
{
  "customerName": "Cliente de Teste",
  "customerEmail": "cliente@example.com",
  "description": "Pedido de demonstração",
  "amount": 49.90,
  "method": "pix"
}
```

### Exemplo de resposta

```json
{
  "id": "uuid-interno",
  "gateway": "pagsmile",
  "gatewayPaymentId": "2026112815200400073",
  "amount": 49.9,
  "currency": "BRL",
  "method": "pix",
  "status": "PENDING",
  "simulated": true,
  "createdAt": "2026-11-28T12:00:00.000Z"
}
```

## 10. Modelo de dados

Entidade `Payment`:

| Campo | Tipo | Descrição |
|---|---|---|
| id | String (UUID) | Identificador interno |
| customerName | String | Nome do cliente |
| customerEmail | String | E-mail do cliente |
| description | String | Descrição do pedido |
| amountInCents | Int | Valor em centavos |
| currency | String | BRL |
| method | String | Método escolhido |
| status | String | Status normalizado |
| gateway | String | Nome do gateway |
| gatewayPaymentId | String? | Identificador externo |
| gatewayReference | String? | Referência enviada |
| gatewayResponse | String? (JSON) | Resposta técnica filtrada |
| simulated | Boolean | Indica simulação |
| createdAt | DateTime | Data de criação |
| updatedAt | DateTime | Última atualização |

Valores monetários são convertidos para centavos inteiros antes da persistência; a exibição no front usa formatação `pt-BR` / `BRL`.

## 11. Como executar os testes

### Back-end

```bash
cd server
npm test
```

### Front-end

```bash
cd client
npm test
```

## 12. Screenshots da aplicação

### Página inicial
![Home](docs/screenshots/home.jpg)

### Novo pagamento
![Novo pagamento](docs/screenshots/new-payment.jpg)

### Detalhes do pagamento
![Detalhes](docs/screenshots/details.jpg)

### Histórico de pagamentos
![Histórico](docs/screenshots/history.jpg)

## 13. Limitações conhecidas

- As credenciais versionadas são as de teste públicas do sandbox do Pagsmile (sem taxa). Credenciais de produção devem ser configuradas localmente.
- O Sandbox simula transações; o histórico é mantido no banco local.
- Sem autenticação de usuários (fora do escopo do MVP).
- Webhook implementado (`POST /api/webhooks/pagsmile`) com validação de assinatura HMAC-SHA256 (Pagsmile-Signature).
- Docker e Docker Compose disponíveis (diferencial implementado).

## 14. Links de entrega

- **Repositório:** https://github.com/Fbgg2k/Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-
- **Tag de entrega:** v1.0.0
- **Aplicação hospedada:** não disponível (execução local conforme seção 6).

## 15. Utilização de Inteligência Artificial

- **Ferramentas utilizadas:** OpenCode (assistente de IA) para apoio ao desenvolvimento.
- **Etapas de utilização:** planejamento da estrutura, geração de código inicial do back-end e front-end, revisão de integração com o gateway, configuração de testes e redação da documentação.
- **Partes apoiadas:** estrutura de pastas, adaptadores dos gateways (Pagsmile e Juntos Se Faz), serviços, controllers, componentes React, testes automatizados e README.
- **Finalidade:** acelerar a implementação mantendo organização e boas práticas, com foco no fluxo principal de pagamentos.
- **Revisão e validação:** todo código gerado foi analisado, ajustado quando necessário, compilado (`tsc`) e validado por meio de execução local e testes automatizados (14 testes de API + 1 teste de componente). A integração real com o Pagsmile foi validada com as credenciais de teste públicas do sandbox (criação de pagamento PIX e consulta de status).

## 16. Estrutura do repositório

```
payflow-demo/
├── client/          # Front-end React + Vite
├── server/          # Back-end Node/Express + Prisma
├── docs/            # Documentação adicional
├── .gitignore
├── package.json
└── README.md
```