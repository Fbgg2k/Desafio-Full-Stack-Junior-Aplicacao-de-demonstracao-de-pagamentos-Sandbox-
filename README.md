# PayFlow Demo — Plataforma de demonstração de pagamentos (Sandbox)

Aplicação Full Stack de demonstração de pagamentos integrada ao gateway **Juntos Se Faz** em ambiente de **Staging/Sandbox**. Permite informar os dados de uma compra fictícia, solicitar a criação de um pagamento e acompanhar o status da transação, com persistência local do histórico.

> ⚠️ Ambiente de testes: nenhuma transação financeira real é realizada. Todos os resultados são simulados pelo gateway.

## 1. Objetivo da aplicação

Demonstrar, de ponta a ponta, o fluxo de criação e consulta de pagamentos integrando uma API própria a um gateway externo em Sandbox, com validação de dados, persistência local, tratamento de erros e interface responsiva.

## 2. Funcionalidades implementadas

- Página inicial com resumo e aviso de ambiente Sandbox.
- Formulário para iniciar uma transação (nome, e-mail, descrição, valor, método).
- Criação de pagamento via API própria, que chama o gateway Sandbox.
- Persistência local da solicitação e da resposta recebida.
- Tela de detalhes com ID interno, ID externo, valor, método, status, data e resposta técnica.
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
                                      |   Adaptador Juntos Se Faz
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
- (Opcional) token de staging do gateway Juntos Se Faz

## 6. Instalação e execução local

```bash
# 1. Clonar o repositório
git clone https://github.com/Fbgg2k/Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-.git
cd Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-

# 2. Back-end
cd server
npm install
cp .env.example .env
# Edite .env e informe JUNTOS_SE_FAZ_TOKEN (token de staging)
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

## 7. Variáveis de ambiente

### `server/.env`

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"

PAYMENT_GATEWAY=juntos-se-faz
JUNTOS_SE_FAZ_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
JUNTOS_SE_FAZ_TOKEN=seu_token_de_staging
```

### `client/.env`

```env
VITE_API_URL=http://localhost:3001/api
```

Arquivos `.env.example` estão versionados com valores fictícios. Nunca versione `.env`, tokens, banco local ou `node_modules`.

## 8. Gateway escolhido e ambiente

- **Gateway:** Juntos Se Faz
- **Ambiente:** Staging/Sandbox (operações simuladas, sem persistência no gateway)
- **Base URL:** `https://www.juntosefaz.com.br/gateway/api/v1`
- **Autenticação:** `Authorization: Bearer SEU_TOKEN`

### Explicação da integração

1. O front-end envia os dados do formulário para `POST /api/payments`.
2. O back-end valida o payload com Zod, normaliza o valor para centavos inteiros e cria um registro local com status `PENDING`.
3. O adaptador `JuntosSeFazGateway` envia `POST /payments` ao gateway com `amount` (em reais), `currency`, `reference`, `method`, `name`, `email` e `description`.
4. A resposta do gateway (status, id externo, `simulated`, `pix_code` quando houver) é persistida em `gatewayResponse`.
5. O status é mapeado para o vocabulário interno (`PENDING`, `APPROVED`, `DECLINED`, `FAILED`, ...).
6. `GET /api/payments` e `GET /api/payments/:id` leem do banco local.
7. `POST /api/payments/:id/refresh` consulta `GET /payments/:id` no gateway (quando houver id externo) e atualiza o status local.

Limitação conhecida do Sandbox: o gateway não persiste recursos ("Retorna o ID informado, sem consultar registros anteriores"). Por isso o histórico da aplicação é mantido no banco local, e um retorno `simulated: true` é identificado na interface como simulação. A consulta externa só reflete o que o gateway realmente retorna.

## 9. Endpoints da API própria

Base: `http://localhost:3001/api`

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Verifica se a API está ativa |
| POST | `/payments` | Valida e solicita criação de pagamento |
| GET | `/payments` | Lista pagamentos locais (mais recentes primeiro) |
| GET | `/payments/:id` | Consulta pagamento pelo ID interno |
| POST | `/payments/:id/refresh` | Consulta o gateway e atualiza o status local |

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
  "gateway": "juntos-se-faz",
  "gatewayPaymentId": "payments_0123456789abcdef",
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

## 12. Prints da aplicação

- Página inicial, formulário, detalhes e histórico disponíveis ao executar localmente (`npm run dev`).

## 13. Limitações conhecidas

- O token de staging não está incluído no repositório (segurança).
- O Sandbox não persiste recursos no gateway; o histórico é mantido localmente.
- Sem autenticação de usuários (fora do escopo do MVP).
- Sem webhook (o gateway não documenta validação de webhook utilizável para este fluxo).
- Sem Docker (diferencial opcional, não implementado no MVP).

## 14. Link da aplicação hospedada

Não disponível no momento (execução local conforme seção 6).

## 15. Utilização de Inteligência Artificial

- **Ferramentas utilizadas:** OpenCode (assistente de IA) para apoio ao desenvolvimento.
- **Etapas de utilização:** planejamento da estrutura, geração de código inicial do back-end e front-end, revisão de integração com o gateway, configuração de testes e redação da documentação.
- **Partes apoiadas:** estrutura de pastas, adaptador do gateway Juntos Se Faz, serviços, controllers, componentes React, testes automatizados e README.
- **Finalidade:** acelerar a implementação mantendo organização e boas práticas, com foco no fluxo principal de pagamentos.
- **Revisão e validação:** todo código gerado foi analisado, ajustado quando necessário, compilado (`tsc`) e validado por meio de execução local e testes automatizados (5 testes de API + 1 teste de componente). A integração real com o gateway depende de um token de staging válido, que não foi fornecido; o tratamento de erros do gateway foi validado com token inválido.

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