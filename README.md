# PayFlow Demo — Plataforma de demonstração de pagamentos

Aplicação Full Stack para simular pagamentos e consultar o histórico local. Por padrão, usa um gateway mock: não exige credenciais, acesso a serviços externos nem movimenta dinheiro. Adaptadores para o Sandbox da **Pagsmile** e para o gateway **Juntos Se Faz** também estão disponíveis como opções.

> ⚠️ Modo padrão: demonstração local. Nenhuma transação financeira real é realizada.

## 1. Objetivo da aplicação

Demonstrar, de ponta a ponta, o fluxo de criação e consulta de pagamentos com validação, persistência local, tratamento de erros e interface responsiva. A integração externa é opcional.

## 2. Funcionalidades implementadas

- Página inicial com resumo e aviso de demonstração local.
- Formulário para iniciar uma transação (nome, e-mail, descrição, valor, método).
- Criação de pagamento via API própria, usando o mock local ou um gateway configurado.
- Persistência local da solicitação e da resposta recebida.
- Tela de detalhes com ID interno, ID externo, valor, método, status, data, QR Code PIX e resposta técnica.
- Exibição visual do QR Code PIX (imagem base64 retornada pelo gateway) e código copiável.
- Histórico de pagamentos ordenado do mais recente ao mais antigo.
- Consulta/atualização de status via endpoint `refresh` (quando suportado).
- Tratamento de erros e feedback visual (sucesso, pendente, recusado/falha, sem resultados, erro de conexão).
- Aviso explícito quando o resultado é simulado.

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
                                      |        +--> Mock local (padrão)
                                      |        +--> Pagsmile Sandbox (opcional)
                                      |        +--> Juntos Se Faz (opcional)
                                      |
                                      v
                              [ Prisma ORM -> SQLite ]
```

- Chamadas a gateways externos saem apenas do back-end; credenciais não vão ao navegador.
- O adaptador de gateway isola URL, autenticação, payloads e respostas.
- O banco SQLite local é a fonte do histórico.

## 5. Pré-requisitos

- Node.js 24 e npm (versões verificadas também no CI)
- Git
- (Opcional) credenciais próprias de Sandbox para testar a integração com a Pagsmile

## 6. Instalação e execução local

```bash
# Clonar o repositório
git clone https://github.com/Fbgg2k/Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-.git
cd Desafio-Full-Stack-Junior-Aplicacao-de-demonstracao-de-pagamentos-Sandbox-

# Instalar as dependências travadas nos lockfiles
npm ci
npm ci --prefix server
npm ci --prefix client

# Gerar o cliente do Prisma e preparar o SQLite local
npm run prisma:generate --prefix server
npm run prisma:deploy --prefix server

# Iniciar API e interface
npm run dev
```

O app fica em http://127.0.0.1:5173 e a API em http://127.0.0.1:3001. O modo padrão é `local-mock`; atualizar o status de um pagamento de teste o marca como aprovado, sem chamar um gateway externo.
Não é necessário criar arquivos `.env` para executar o modo padrão.

### Execução com Docker (opcional)

```bash
docker compose up --build
```

- Front-end: http://127.0.0.1:8080
- Back-end: http://127.0.0.1:3001

## 7. Variáveis de ambiente

O arquivo `server/.env.example` já seleciona o mock local:

```env
PORT=3001
HOST=127.0.0.1
NODE_ENV=development
DATABASE_URL="file:./dev.db"
PAYMENT_GATEWAY=local-mock
```

Para usar o Sandbox Pagsmile, configure `PAYMENT_GATEWAY=pagsmile` e suas próprias credenciais localmente:

```env
PAGSMILE_BASE_URL=https://gateway-test.pagsmile.com
PAGSMILE_APP_ID=
PAGSMILE_SECURITY_KEY=
PAGSMILE_NOTIFY_URL=http://localhost:3001/api/webhooks/pagsmile
```

Não coloque credenciais no repositório. O modo local não gera QR Code PIX.

### `client/.env`

```env
VITE_API_URL=http://127.0.0.1:3001/api
```

Os arquivos `.env` e bancos locais não devem ser commitados. Os exemplos versionados não contêm credenciais.

## 8. Gateway escolhido e ambiente

- **Padrão:** mock local (sem chamadas externas)
- **Opcional:** Pagsmile Sandbox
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

A integração Pagsmile requer credenciais de Sandbox fornecidas pelo gateway. A execução padrão não depende delas.

## 9. Endpoints da API própria

Base: `http://127.0.0.1:3001/api`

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
  "gateway": "local-mock",
  "gatewayPaymentId": "mock_uuid",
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

```bash
npm test
npm run build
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

- A integração externa com Pagsmile requer credenciais próprias de Sandbox.
- O mock local simula o fluxo; o histórico é mantido no banco local.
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
- **Revisão e validação:** o projeto é compilado e validado com testes automatizados no CI para Linux, macOS e Windows.

## 16. Estrutura do repositório

```
payflow-demo/
├── client/          # Front-end React + Vite
├── server/          # Back-end Node/Express + Prisma
├── docs/            # Documentação adicional
├── .github/         # CI em Linux, macOS e Windows
├── .gitignore
├── .nvmrc
├── package.json
├── package-lock.json
└── README.md
```