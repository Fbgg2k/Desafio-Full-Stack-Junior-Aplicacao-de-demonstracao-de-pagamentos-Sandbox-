# Escopo técnico — Desafio Full Stack Júnior
## Aplicação de demonstração de pagamentos (Sandbox)

> Documento-base para planejamento, configuração, implementação, testes e entrega do desafio técnico.
>
> **Objetivo:** construir uma aplicação Full Stack simples, funcional, responsiva e bem documentada, com criação e consulta de pagamentos por meio de um gateway obrigatório em ambiente de testes.

---

## 1. Leitura dos requisitos do desafio

### Requisitos obrigatórios

- [ ] Aplicação Full Stack com uma finalidade clara.
- [ ] Interface funcional e responsiva.
- [ ] Formulário para iniciar uma transação.
- [ ] Exibição do status do pagamento.
- [ ] API própria no back-end.
- [ ] Integração com pelo menos um gateway aceito:
  - [ ] Juntos Se Faz; ou
  - [ ] Pagsmile.
- [ ] Criação e consulta de pagamentos.
- [ ] Persistência dos dados em banco de dados próprio.
- [ ] Validação dos dados recebidos.
- [ ] Tratamento de erros e exceções.
- [ ] Credenciais protegidas por variáveis de ambiente.
- [ ] README com instruções completas.
- [ ] Repositório GitHub independente, sem fork do repositório do avaliador.
- [ ] Documentação obrigatória sobre o uso de inteligência artificial.

### Diferenciais que serão priorizados se houver tempo

- [ ] Histórico de transações.
- [ ] Testes automatizados.
- [ ] Docker e Docker Compose.
- [ ] Deploy.
- [ ] Webhook, somente se o gateway escolhido oferecer e documentar esse recurso.
- [ ] Autenticação de usuários (não será prioridade para a primeira versão).

### Critérios de avaliação

| Critério | Peso | Como atender |
|---|---:|---|
| Funcionalidade da aplicação | 25% | Fluxo completo: formulário, criação, persistência, consulta e status |
| Integração com gateway | 25% | Comunicação real com o gateway em Sandbox/Staging |
| Organização e qualidade do código | 20% | Separação front/back, camadas, nomes claros e tratamento de erros |
| Segurança e validação | 10% | Segredos no `.env`, validação no servidor e proteção de dados |
| Criatividade e experiência do usuário | 10% | Interface simples, responsiva e feedbacks claros |
| Documentação | 10% | README, configuração, endpoints, testes e uso de IA |

---

## 2. Projeto proposto

### Nome provisório

**PayFlow Demo — Plataforma de demonstração de pagamentos**

### Objetivo

Permitir que uma pessoa informe os dados de uma compra fictícia, escolha um método de pagamento disponível no Sandbox, solicite a criação de um pagamento e acompanhe o status da transação.

### Escopo funcional da primeira versão (MVP)

1. Página inicial com resumo da aplicação.
2. Formulário de pagamento com:
   - nome do cliente;
   - e-mail;
   - descrição do pedido;
   - valor em reais;
   - método de pagamento disponível na integração.
3. Envio dos dados para a API própria.
4. Validação dos dados no back-end.
5. Criação da solicitação no gateway Sandbox.
6. Persistência local da solicitação e da resposta recebida.
7. Página ou área de detalhes com:
   - identificador interno;
   - identificador do gateway, quando retornado;
   - valor;
   - método;
   - status;
   - data de criação;
   - código/QR ou instrução de pagamento, caso o gateway retorne.
8. Consulta do status pela API própria.
9. Listagem/histórico de pagamentos.
10. Mensagens de sucesso, processamento e erro.

### Fora do escopo inicial

- Pagamentos reais ou movimentação de dinheiro.
- Cadastro completo de produtos e estoque.
- Carrinho de compras complexo.
- Sistema de autenticação e recuperação de senha.
- Painel administrativo avançado.
- Reembolsos, recorrência e assinaturas.
- Múltiplos gateways simultâneos.
- Webhook sem suporte confirmado na documentação do gateway.

**Regra:** entregar primeiro um fluxo pequeno funcionando de ponta a ponta. Funcionalidades extras só entram depois dos requisitos obrigatórios.

---

## 3. Tecnologias recomendadas

A stack abaixo prioriza JavaScript/TypeScript, React e Node.js, além de uma configuração local simples.

| Camada | Tecnologia | Finalidade |
|---|---|---|
| Linguagem | TypeScript | Tipagem e redução de erros |
| Front-end | React | Construção da interface |
| Build do front-end | Vite | Inicialização e build |
| Estilo | CSS Modules ou Tailwind CSS | Interface responsiva |
| Rotas front-end | React Router | Navegação entre páginas |
| Back-end | Node.js | Ambiente de execução |
| API | Express | Endpoints REST |
| Validação | Zod | Validar payloads e variáveis |
| Banco de dados | SQLite | Persistência local simples |
| ORM | Prisma | Modelagem e acesso ao banco |
| Requisições HTTP | Axios ou Fetch API | Comunicação com gateway e API |
| Variáveis de ambiente | dotenv | Carregar configurações locais |
| Testes back-end | Vitest + Supertest | Testes unitários e de API |
| Testes front-end | Vitest + Testing Library | Testes de componentes |
| Controle de versão | Git e GitHub | Histórico e entrega |
| Qualidade | ESLint + Prettier | Padronização do código |
| API | Swagger/OpenAPI (opcional) | Documentar endpoints |
| Containers | Docker Compose (opcional) | Reproduzir ambiente |

### Decisão sobre banco de dados

Para um desafio curto, SQLite reduz a configuração e atende ao requisito de persistência. O arquivo do banco deve ficar fora do controle de versão. Se houver necessidade de demonstrar uma infraestrutura mais próxima de produção, PostgreSQL com Docker pode substituir o SQLite, mas não é necessário começar por essa complexidade.

### Gateway escolhido para o planejamento

**Juntos Se Faz — Staging**, por possuir uma página pública de documentação técnica consultável.

- Portal: https://www.juntosefaz.com.br/gateway
- Documentação consultada: https://www.juntosefaz.com.br/gateway/docs
- Base URL documentada: `https://www.juntosefaz.com.br/gateway/api/v1`
- Autenticação documentada: `Authorization: Bearer SEU_TOKEN`
- Ambiente: staging, com operações simuladas.

> **Atenção importante:** a documentação consultada informa que o ambiente de staging simula operações e não mantém persistência dos recursos no gateway. Portanto, o projeto deve persistir as transações no seu próprio banco. A documentação também apresenta exemplos/respostas diferentes para algumas operações; antes de implementar o serviço definitivo, obtenha o token de staging e valide os endpoints de criação e consulta com os exemplos oficiais. Não trate a resposta simulada como confirmação de pagamento real.

> O desafio aceita também Pagsmile. Se a conta ou documentação disponibilizada ao candidato exigir esse gateway, mantenha a arquitetura `PaymentGateway` isolada e implemente um adaptador Pagsmile sem reescrever as telas e regras centrais.

---

## 4. Arquitetura da solução

### Visão geral

```text
[ React + Vite ]
       |
       | HTTP / JSON
       v
[ API Node.js + Express ]
       |
       +--> Validação (Zod)
       |
       +--> Serviço de pagamentos
       |        |
       |        v
       |   Adaptador Juntos Se Faz
       |        |
       |        v
       |   Gateway Sandbox
       |
       v
[ Prisma ORM ]
       |
       v
[ SQLite - banco local ]
```

### Responsabilidades

**Front-end**
- Exibir formulário e histórico.
- Validar campos para melhorar a experiência (sem substituir a validação do servidor).
- Chamar a API própria.
- Apresentar status e erros de forma compreensível.

**Back-end**
- Receber e validar os dados.
- Calcular/normalizar valores monetários com cuidado.
- Criar registro local com status inicial.
- Comunicar-se com o gateway.
- Atualizar o registro com a resposta do gateway.
- Consultar o status quando houver endpoint suportado.
- Centralizar erros e logs sem expor credenciais.

**Gateway adapter**
- Isolar URL, autenticação, payloads e respostas do fornecedor.
- Não deixar chamadas diretas ao gateway espalhadas pelos controllers.
- Permitir trocar de gateway com impacto mínimo no restante do projeto.

**Banco de dados**
- Guardar dados necessários para o histórico.
- Guardar identificador externo e status retornado.
- Guardar resposta técnica reduzida, sem armazenar segredos ou dados desnecessários.

---

## 5. Estrutura de pastas sugerida

```text
payflow-demo/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PaymentForm.tsx
│   │   │   ├── PaymentStatus.tsx
│   │   │   └── PaymentCard.tsx
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── NewPaymentPage.tsx
│   │   │   └── PaymentDetailsPage.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts
│   │   ├── controllers/
│   │   │   └── payment.controller.ts
│   │   ├── middlewares/
│   │   │   ├── error-handler.ts
│   │   │   └── validate.ts
│   │   ├── routes/
│   │   │   └── payment.routes.ts
│   │   ├── schemas/
│   │   │   └── payment.schema.ts
│   │   ├── services/
│   │   │   ├── payment.service.ts
│   │   │   └── gateways/
│   │   │       ├── payment-gateway.interface.ts
│   │   │       └── juntos-se-faz.gateway.ts
│   │   ├── repositories/
│   │   │   └── payment.repository.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── API.md
│   └── EVIDENCIAS.md
├── .gitignore
├── README.md
└── package.json
```

---

## 6. Modelo de dados inicial

### Entidade `Payment`

| Campo | Tipo sugerido | Descrição |
|---|---|---|
| `id` | String/UUID | Identificador interno |
| `customerName` | String | Nome do cliente |
| `customerEmail` | String | E-mail do cliente |
| `description` | String | Descrição do pedido |
| `amountInCents` | Int | Valor em centavos |
| `currency` | String | BRL |
| `method` | String | Método escolhido |
| `status` | String | Status normalizado |
| `gateway` | String | Nome do gateway |
| `gatewayPaymentId` | String opcional | Identificador externo |
| `gatewayReference` | String opcional | Referência enviada |
| `gatewayResponse` | JSON opcional | Resposta técnica filtrada |
| `createdAt` | DateTime | Data de criação |
| `updatedAt` | DateTime | Data da última atualização |

### Cuidados com valores monetários

- [ ] Receber valor em formato definido e validado.
- [ ] Converter para centavos inteiros antes de persistir.
- [ ] Não utilizar operações de ponto flutuante para somas financeiras.
- [ ] Exibir no front-end com formatação `pt-BR` e moeda `BRL`.
- [ ] Validar valor maior que zero e limite máximo definido para o teste.

### Status internos sugeridos

| Status interno | Significado |
|---|---|
| `PENDING` | Aguardando processamento/pagamento |
| `APPROVED` | Aprovado conforme retorno confiável do gateway |
| `DECLINED` | Recusado |
| `FAILED` | Falha na criação ou processamento |
| `CANCELLED` | Cancelado |
| `REFUNDED` | Estornado, se esse fluxo for implementado |

Não assuma que todos esses estados são suportados pelo gateway. Faça o mapeamento somente a partir dos estados documentados e retornados. Um retorno `simulated: true` deve ser identificado na interface como simulação.

---

## 7. Contrato inicial da API própria

Os caminhos abaixo são uma proposta para a API do projeto, não endpoints do gateway.

| Método | Rota | Responsabilidade |
|---|---|---|
| `GET` | `/api/health` | Verificar se a API está ativa |
| `POST` | `/api/payments` | Validar e solicitar a criação de pagamento |
| `GET` | `/api/payments` | Listar pagamentos locais |
| `GET` | `/api/payments/:id` | Consultar pagamento pelo ID interno |
| `POST` | `/api/payments/:id/refresh` | Consultar gateway e atualizar status local, se suportado |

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

### Exemplo de resposta da API própria

```json
{
  "id": "uuid-interno",
  "gateway": "juntos-se-faz",
  "gatewayPaymentId": "id-retornado-pelo-gateway",
  "amount": 49.90,
  "currency": "BRL",
  "method": "pix",
  "status": "PENDING",
  "simulated": true,
  "createdAt": "2026-11-28T12:00:00.000Z"
}
```

A resposta real deverá refletir os campos efetivamente retornados pelo gateway. Não invente `gatewayPaymentId`, QR Code, código Pix ou status se a API não os fornecer.

### Regras dos endpoints

**POST `/api/payments`**
1. Validar nome, e-mail, descrição, valor e método.
2. Criar referência única para rastrear a solicitação.
3. Registrar a tentativa no banco.
4. Enviar a requisição ao gateway pelo adaptador.
5. Atualizar o registro com a resposta.
6. Retornar ao front-end os dados seguros e necessários.

**GET `/api/payments`**
- Retornar somente registros locais.
- Ordenar do mais recente para o mais antigo.
- Permitir paginação simples, se necessário.

**GET `/api/payments/:id`**
- Buscar pelo identificador interno.
- Retornar `404` quando não existir.

**POST `/api/payments/:id/refresh`**
- Consultar o gateway somente se houver endpoint de consulta documentado e utilizável.
- Atualizar o status local com a resposta.
- Se o Sandbox não mantiver recursos ou não permitir consulta real, deixar isso explícito e não simular uma consulta como se fosse real.

---

## 8. Configuração do ambiente

### Pré-requisitos

- [ ] Node.js LTS instalado.
- [ ] npm instalado.
- [ ] Git instalado.
- [ ] Conta no GitHub.
- [ ] Editor VS Code ou IntelliJ.
- [ ] Conta/acesso ao gateway escolhido.
- [ ] Token de Sandbox/Staging.
- [ ] Navegador atualizado.

Verificar instalações:

```bash
node --version
npm --version
git --version
```

### Inicialização do repositório

```bash
mkdir payflow-demo
cd payflow-demo
git init
npm init -y

mkdir client server docs
```

### Inicialização do front-end

Na raiz do projeto:

```bash
npm create vite@latest client -- --template react-ts
cd client
npm install
npm install react-router-dom
```

Instalar biblioteca visual somente após decidir o padrão de interface. Para manter o MVP enxuto, CSS simples ou Tailwind são suficientes.

### Inicialização do back-end

A partir da raiz:

```bash
cd server
npm init -y
npm install express cors dotenv zod axios
npm install @prisma/client
npm install -D typescript tsx @types/node @types/express @types/cors prisma
npx tsc --init
npx prisma init --datasource-provider sqlite
```

Configurar scripts de desenvolvimento e produção no `package.json` do servidor. Exemplo de comandos esperados:

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

> Os comandos são um roteiro de configuração. Ajuste scripts, caminhos e versões conforme os arquivos gerados pelo npm/Prisma e mantenha as dependências compatíveis.

### Variáveis de ambiente do servidor

Criar `server/.env` localmente:

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"

PAYMENT_GATEWAY=juntos-se-faz
JUNTOS_SE_FAZ_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
JUNTOS_SE_FAZ_TOKEN=COLOQUE_SEU_TOKEN_DE_STAGING
```

Criar `server/.env.example` com os mesmos nomes e valores fictícios:

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"

PAYMENT_GATEWAY=juntos-se-faz
JUNTOS_SE_FAZ_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
JUNTOS_SE_FAZ_TOKEN=seu_token_de_staging
```

### Variáveis de ambiente do front-end

Criar `client/.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

Criar `client/.env.example`:

```env
VITE_API_URL=http://localhost:3001/api
```

**Segurança:**
- [ ] Nunca colocar token do gateway em variável `VITE_*`.
- [ ] Nunca enviar token ao navegador.
- [ ] Adicionar `.env`, bancos locais e arquivos de build ao `.gitignore`.
- [ ] Versionar somente `.env.example` com valores fictícios.
- [ ] Se um segredo for enviado ao Git por engano, revogar/rotacionar o token.

### `.gitignore` mínimo

```gitignore
node_modules/
dist/
build/
.env
.env.*
!.env.example
*.db
*.sqlite
coverage/
.DS_Store
```

---

## 9. Integração com o gateway

### Sequência de implementação

- [ ] Criar conta/acesso no gateway escolhido.
- [ ] Obter credencial exclusiva de Sandbox/Staging.
- [ ] Ler autenticação, endpoints, payloads, respostas e erros da documentação.
- [ ] Testar autenticação com uma requisição mínima usando `curl` ou Postman.
- [ ] Confirmar qual endpoint cria o recurso de pagamento.
- [ ] Confirmar qual endpoint consulta o recurso.
- [ ] Confirmar os métodos disponíveis (por exemplo, Pix ou cartão).
- [ ] Confirmar quais campos são obrigatórios.
- [ ] Confirmar se há webhook e como validar sua autenticidade.
- [ ] Implementar o adaptador no back-end.
- [ ] Tratar timeout, falha de rede, token inválido e limite de requisições.
- [ ] Registrar a resposta necessária para auditoria sem armazenar segredos.
- [ ] Testar os cenários de sucesso e falha.

### Regras técnicas

- Toda chamada ao gateway deve sair do back-end.
- Utilizar HTTPS.
- Enviar o token no cabeçalho de autorização conforme a documentação.
- Definir timeout para chamadas externas.
- Não confiar em status enviado pelo navegador.
- Não marcar pagamento como aprovado por decisão do front-end.
- Não expor mensagens internas, tokens ou stack traces ao usuário.
- Implementar idempotência/referência única se o gateway oferecer suporte.
- Não repetir automaticamente uma criação de pagamento sem avaliar risco de duplicidade.

### Observação específica sobre o Juntos Se Faz

A documentação pública consultada descreve a base `/gateway/api/v1`, autenticação Bearer e ambiente Staging. Ela também informa que as operações são simuladas e que os recursos não ficam persistidos no gateway. Por isso:

1. O banco local do PayFlow será a fonte do histórico da aplicação.
2. O identificador externo será armazenado quando a resposta fornecer um.
3. A consulta externa só será implementada conforme a operação de consulta realmente documentada.
4. A interface informará que os resultados pertencem ao ambiente de testes.
5. Não será afirmado que houve pagamento financeiro real.

Documentação: https://www.juntosefaz.com.br/gateway/docs

---

## 10. Interface e experiência do usuário

### Telas

**1. Página inicial**
- [ ] Nome e breve explicação do PayFlow Demo.
- [ ] Aviso de ambiente Sandbox.
- [ ] Botão para iniciar pagamento.
- [ ] Acesso ao histórico.

**2. Novo pagamento**
- [ ] Campo nome.
- [ ] Campo e-mail.
- [ ] Campo descrição.
- [ ] Campo valor.
- [ ] Seletor de método permitido.
- [ ] Botão de criar pagamento.
- [ ] Indicador de carregamento.
- [ ] Mensagens de validação.

**3. Detalhes do pagamento**
- [ ] ID interno.
- [ ] ID externo, quando houver.
- [ ] Valor e método.
- [ ] Status.
- [ ] Data/hora.
- [ ] Dados de pagamento retornados pelo gateway, se houver.
- [ ] Botão para atualizar/consultar status, quando suportado.
- [ ] Aviso de simulação.

**4. Histórico**
- [ ] Listagem das transações.
- [ ] Status visual.
- [ ] Valor e data.
- [ ] Link para detalhes.
- [ ] Estado vazio quando não houver registros.
- [ ] Mensagem de erro quando a API estiver indisponível.

### Estados visuais obrigatórios

- [ ] Inicial.
- [ ] Carregando.
- [ ] Sucesso.
- [ ] Pendente.
- [ ] Recusado/falha.
- [ ] Sem resultados.
- [ ] Erro de conexão.

### Acessibilidade e responsividade

- [ ] Labels associados aos campos.
- [ ] Navegação por teclado.
- [ ] Contraste adequado.
- [ ] Mensagens de erro próximas aos campos.
- [ ] Layout utilizável em celular e desktop.

---

## 11. Plano de execução e checklist por etapas

### Etapa 1 — Entendimento e preparação

- [ ] Ler integralmente o desafio.
- [ ] Confirmar gateway e acesso ao Sandbox.
- [ ] Criar repositório GitHub independente.
- [ ] Definir nome e descrição do projeto.
- [ ] Criar estrutura de pastas.
- [ ] Registrar decisões técnicas neste documento.

**Critério de conclusão:** repositório criado, ambiente instalado e gateway escolhido.

### Etapa 2 — Prova de integração

- [ ] Obter token de Sandbox.
- [ ] Configurar `.env`.
- [ ] Fazer chamada de teste ao gateway.
- [ ] Confirmar autenticação.
- [ ] Identificar endpoint e payload de criação.
- [ ] Identificar consulta de status disponível.
- [ ] Guardar exemplos de request/response sem credenciais.

**Critério de conclusão:** chamada de teste executada e comportamento documentado. Não avançar para a integração completa enquanto autenticação e contrato não estiverem compreendidos.

### Etapa 3 — Back-end e banco

- [ ] Configurar TypeScript e Express.
- [ ] Configurar Prisma e SQLite.
- [ ] Criar modelo `Payment`.
- [ ] Executar migration.
- [ ] Criar rota de health check.
- [ ] Criar schema Zod.
- [ ] Criar repository.
- [ ] Criar service.
- [ ] Criar interface de gateway.
- [ ] Implementar adaptador do gateway.
- [ ] Criar endpoint de criação.
- [ ] Criar endpoint de listagem.
- [ ] Criar endpoint de detalhes.
- [ ] Criar endpoint de atualização/consulta, se suportado.
- [ ] Implementar middleware central de erros.
- [ ] Testar endpoints pelo Postman/Insomnia.

**Critério de conclusão:** API valida, persiste e retorna transações de forma consistente.

### Etapa 4 — Front-end

- [ ] Configurar React, Vite e TypeScript.
- [ ] Configurar React Router.
- [ ] Criar layout responsivo.
- [ ] Criar página inicial.
- [ ] Criar formulário.
- [ ] Configurar serviço HTTP para API própria.
- [ ] Criar tela de detalhes.
- [ ] Criar histórico.
- [ ] Exibir status e mensagens de erro.
- [ ] Exibir aviso de Sandbox.
- [ ] Validar fluxo em celular e desktop.

**Critério de conclusão:** usuário consegue iniciar uma transação pela interface e visualizar o resultado retornado pela API.

### Etapa 5 — Testes e segurança

- [ ] Testar criação válida.
- [ ] Testar campos obrigatórios ausentes.
- [ ] Testar e-mail inválido.
- [ ] Testar valor zero, negativo e inválido.
- [ ] Testar método não permitido.
- [ ] Testar token inválido/ausente.
- [ ] Testar falha de rede/timeout.
- [ ] Testar resposta inesperada do gateway.
- [ ] Testar consulta de ID inexistente.
- [ ] Conferir persistência após reiniciar o servidor.
- [ ] Conferir que o token não aparece no navegador.
- [ ] Conferir que `.env` não está no Git.
- [ ] Executar testes automatizados disponíveis.

**Critério de conclusão:** principais cenários funcionam e falhas não derrubam a aplicação.

### Etapa 6 — Documentação e entrega

- [ ] Escrever README.
- [ ] Descrever objetivo e funcionalidades.
- [ ] Listar tecnologias.
- [ ] Documentar pré-requisitos.
- [ ] Documentar instalação.
- [ ] Documentar variáveis de ambiente.
- [ ] Identificar gateway e ambiente.
- [ ] Explicar integração e limitações do Sandbox.
- [ ] Documentar endpoints da API.
- [ ] Explicar uso de IA de forma transparente.
- [ ] Adicionar imagens/prints da aplicação.
- [ ] Conferir `.env.example`.
- [ ] Conferir `.gitignore`.
- [ ] Fazer build de produção.
- [ ] Revisar histórico de commits.
- [ ] Conferir se o repositório está acessível à equipe avaliadora.
- [ ] Enviar os links solicitados em resposta ao e-mail recebido.

**Critério de conclusão:** outra pessoa consegue clonar, configurar e executar o projeto seguindo o README.

---

## 12. Estratégia de Git e commits

### Branches

Para um projeto individual e curto:

- `main`: versão estável para entrega.
- `develop`: integração das funcionalidades (opcional).
- branches curtas por funcionalidade, se fizer sentido:
  - `feat/payment-form`
  - `feat/payment-api`
  - `feat/gateway-integration`
  - `test/payment-flow`
  - `docs/readme`

### Padrão de commits

Utilizar mensagens objetivas, preferencialmente no padrão Conventional Commits:

| Tipo | Uso | Exemplo |
|---|---|---|
| `chore` | Configuração e dependências | `chore: initialize project structure` |
| `feat` | Nova funcionalidade | `feat: add payment creation endpoint` |
| `fix` | Correção | `fix: handle invalid gateway response` |
| `refactor` | Reorganização sem mudar comportamento | `refactor: isolate gateway integration` |
| `test` | Testes | `test: cover payment validation` |
| `docs` | Documentação | `docs: describe local setup` |
| `style` | Formatação sem mudança funcional | `style: format payment components` |

### Checklist de Git

- [ ] Criar o repositório na própria conta, sem fork.
- [ ] Fazer commits pequenos e relacionados a uma tarefa.
- [ ] Evitar um único commit com todo o projeto.
- [ ] Não commitar `.env`, tokens, banco local ou `node_modules`.
- [ ] Revisar `git status` antes de cada commit.
- [ ] Revisar `git diff` antes de enviar.
- [ ] Usar mensagens que expliquem a mudança.
- [ ] Manter `main` executável.
- [ ] Fazer push regularmente.
- [ ] Criar tag de entrega, por exemplo `v1.0.0`, se houver tempo.

Comandos úteis:

```bash
git status
git diff
git add .
git commit -m "feat: add payment creation flow"
git push origin main
```

Antes de enviar o repositório, conferir se nenhum segredo foi commitado. Se isso acontecer, remover o segredo do histórico não substitui a revogação/rotação da credencial.

---

## 13. Testes de aceitação do MVP

A entrega mínima será considerada funcional quando os cenários abaixo forem atendidos:

| ID | Cenário | Resultado esperado |
|---|---|---|
| AT-01 | Abrir a aplicação | Página inicial carrega |
| AT-02 | Enviar formulário válido | API recebe a solicitação |
| AT-03 | Criar pagamento | Back-end chama o gateway Sandbox |
| AT-04 | Gateway responder | Resposta é persistida no banco local |
| AT-05 | Consultar histórico | Pagamento aparece na listagem |
| AT-06 | Abrir detalhes | Dados e status são exibidos |
| AT-07 | Enviar formulário inválido | API rejeita com mensagem apropriada |
| AT-08 | Gateway indisponível | Usuário recebe feedback e erro é tratado |
| AT-09 | Reiniciar back-end | Histórico local continua disponível |
| AT-10 | Inspecionar navegador | Token do gateway não está exposto |
| AT-11 | Clonar projeto | README permite configurar a aplicação |
| AT-12 | Conferir repositório | Não há credenciais ou arquivos locais sensíveis |

---

## 14. Organização do prazo

O desafio informa prazo de **3 dias úteis a partir do recebimento do e-mail**. A distribuição abaixo é uma sugestão de priorização, não uma alteração do prazo oficial. Confirme com o recrutador caso precise de extensão.

| Período sugerido | Prioridade |
|---|---|
| Dia 1 | Configuração, entendimento do gateway, prova de integração e modelo de dados |
| Dia 2 | API, persistência, integração e interface principal |
| Dia 3 | Histórico, testes, correções, README, revisão do Git e entrega |

### Regra de priorização se o tempo apertar

1. Gateway autenticando e respondendo no Sandbox.
2. API criando pagamento e persistindo localmente.
3. Interface iniciando pagamento e exibindo resposta/status.
4. Histórico e consulta.
5. Testes essenciais e tratamento de erros.
6. README e evidências.
7. Diferenciais (Docker, deploy, autenticação e webhook).

Não sacrificar o fluxo principal para adicionar funcionalidades opcionais.

---

## 15. README final — conteúdo obrigatório

O README da entrega deverá conter:

- [ ] Nome e descrição.
- [ ] Objetivo da aplicação.
- [ ] Funcionalidades implementadas.
- [ ] Tecnologias utilizadas.
- [ ] Arquitetura resumida.
- [ ] Pré-requisitos.
- [ ] Passo a passo para execução local.
- [ ] Configuração das variáveis de ambiente.
- [ ] Gateway escolhido.
- [ ] Ambiente Sandbox/Staging utilizado.
- [ ] Explicação da integração.
- [ ] Endpoints da API.
- [ ] Modelo de dados.
- [ ] Como executar testes.
- [ ] Prints ou GIF da aplicação.
- [ ] Limitações conhecidas.
- [ ] Link do deploy, se houver.
- [ ] Declaração de uso de IA.

### Declaração de uso de IA

O desafio exige documentar:
- ferramenta(s) utilizada(s);
- etapas em que foram utilizadas;
- funcionalidades ou trechos apoiados por IA;
- finalidade do uso;
- como o código foi revisado, validado e testado.

Modelo para preencher com informações verdadeiras:

```md
## Utilização de Inteligência Artificial

Ferramentas utilizadas: [informar ferramentas ou declarar que nenhuma foi utilizada].

Etapas de utilização: [planejamento, esclarecimento de dúvidas, revisão, testes etc.].

Partes apoiadas: [descrever exatamente funcionalidades ou arquivos].

Finalidade: [explicar o objetivo do apoio].

Revisão e validação: todo código sugerido foi analisado, compreendido,
ajustado quando necessário e validado por meio de execução e testes.
```

Não declare que um teste foi executado se ele não tiver sido executado.

---

## 16. Riscos e decisões que precisam ser confirmadas

- [ ] Confirmar acesso e token de Sandbox.
- [ ] Confirmar endpoint de criação e consulta na documentação/conta.
- [ ] Confirmar métodos de pagamento realmente disponíveis.
- [ ] Confirmar formato e semântica dos status.
- [ ] Confirmar se o Sandbox permite consultar transações criadas.
- [ ] Confirmar se há webhook documentado e como validar sua origem.
- [ ] Confirmar se o avaliador espera algum fluxo específico além dos requisitos do README.

**Risco importante:** um Sandbox pode simular respostas sem executar uma liquidação real ou manter registros externos. Isso não elimina a obrigação do projeto de persistir os dados localmente e demonstrar claramente o que foi simulado.

---

## 17. Definição de pronto para entrega

- [ ] O projeto inicia seguindo o README.
- [ ] O front-end acessa a API própria.
- [ ] A API valida os dados.
- [ ] A API integra com o gateway escolhido em Sandbox.
- [ ] A transação fica registrada no banco local.
- [ ] O usuário consegue visualizar o status retornado.
- [ ] O histórico é carregado do banco local.
- [ ] Erros comuns são tratados.
- [ ] Credenciais não estão no repositório.
- [ ] `.env.example` está preenchido com nomes de variáveis e valores fictícios.
- [ ] README documenta instalação, integração, testes e uso de IA.
- [ ] Repositório GitHub é independente e acessível.
- [ ] Commits representam etapas reais do desenvolvimento.
- [ ] Links de entrega foram enviados conforme a orientação recebida.

---

## 18. Referências

- Desafio técnico fornecido pelo recrutador (`README.md` anexado).
- Juntos Se Faz — Gateway: https://www.juntosefaz.com.br/gateway
- Juntos Se Faz — Documentação da API: https://www.juntosefaz.com.br/gateway/docs
- React: https://react.dev/
- Vite: https://vite.dev/
- Node.js: https://nodejs.org/
- Express: https://expressjs.com/
- Prisma: https://www.prisma.io/docs
- Zod: https://zod.dev/
- Vitest: https://vitest.dev/
- Git: https://git-scm.com/doc

---

**Próxima etapa recomendada:** executar a Etapa 1 e, principalmente, validar a autenticação e os endpoints do Sandbox antes de desenvolver o fluxo completo. Este documento é o plano de trabalho; os detalhes finais da integração devem seguir o contrato efetivamente disponível na conta e na documentação do gateway.
