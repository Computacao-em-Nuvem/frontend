# FSA Hardware & Peripherals — Frontend Web (Next.js + React + Tailwind CSS)

Interface web responsiva com suporte a **Modo Claro e Escuro** desenvolvida para o sistema de gestão de catálogo e controle transacional de estoque da **FSA Hardware & Peripherals** (Projeto de Extensão Interdisciplinar — **PEI Parte 2** de Computação em Nuvem).

### Links Ativos em Nuvem e Repositórios
- **Aplicação Web (Vercel Edge):** [https://fsahardware.vercel.app](https://fsahardware.vercel.app)
- **API REST Backend (Render):** [https://fsa-hardware-api.onrender.com](https://fsa-hardware-api.onrender.com)
- **Documentação Swagger UI:** [https://fsa-hardware-api.onrender.com/docs/](https://fsa-hardware-api.onrender.com/docs/)
- **Healthcheck da API:** [https://fsa-hardware-api.onrender.com/health](https://fsa-hardware-api.onrender.com/health)
- **Repositório Backend (API REST):** [https://github.com/Computacao-em-Nuvem/backend-api-rest](https://github.com/Computacao-em-Nuvem/backend-api-rest)
- **Repositório Frontend (Next.js):** [https://github.com/Computacao-em-Nuvem/frontend](https://github.com/Computacao-em-Nuvem/frontend)

---

## 1. Equipe e Gestão Ágil

| Integrante | Papel Principal | Responsabilidades |
|---|---|---|
| **Guilherme Brito** | Arquitetura Backend & Autenticação | Estrutura da aplicação (`create_app`), configuração por ambiente, autenticação JWT HS256, política CORS e padronização de envelopes/erros |
| **Maria Ellen** | Modelagem Relacional, Regras de Negócio & Frontend | Schema SQLAlchemy, migrações Alembic (`Flask-Migrate`), CRUD de categorias/produtos, estoque transacional e interface web Next.js/Vercel |
| **Daniel Marques C.** | Containerização, CI/CD & Deploy Cloud | `Dockerfile` não-root, `docker-compose.yml`, pipeline GitHub Actions (lint, testes, build, smoke test e deploy) e configuração Vercel/Render/Supabase |
| **William Costa** | Documentação OpenAPI & Qualidade | Especificação Swagger em `/docs/`, suíte de testes (`pytest` + cobertura), documentação arquitetural, gestão ágil e coleta de evidências |

- **Quadro Kanban / GitHub Issues:** `https://github.com/orgs/Computacao-em-Nuvem/projects` *(acompanhamento de tarefas To Do → In Progress → Review → Done).*

---

## 2. Arquitetura em Nuvem (Frontend + API + Banco de Dados)

![System Design e Arquitetura Cloud](docs/arch/system-design.png)

### Stack Tecnológica do Frontend

| Camada | Tecnologia | Finalidade |
|---|---|---|
| **Framework Web** | Next.js 16 (App Router) + React 19 | Renderização híbrida, roteamento, proxy `/proxy-api/*` e build `standalone` para containers |
| **Linguagem** | TypeScript 5 | Tipagem estrita dos envelopes `{ data, meta }` e `{ error }` da API REST |
| **Estilização & Tema** | Tailwind CSS + `next-themes` | Design responsivo com suporte nativo a **Modo Claro e Modo Escuro** |
| **Ícones & Feedback** | `lucide-react` + `sonner` | Ícones vetoriais e notificações toast para operações e erros de negócio |
| **Containerização & Registry** | Docker Multi-Stage (`node:22-alpine`) | Imagem de produção enxuta com usuário não-root (`nextjs`), pronta para GHCR / Docker Hub ou deploy gerenciado na Vercel |
| **CI/CD** | GitHub Actions (`.github/workflows/ci.yml`) | Validação automatizada de tipagem (`tsc --noEmit`), build de produção (`next build`) e `docker build` |

---

## 3. Funcionalidades Implementadas

- **Monitor de Saúde e Latência da Nuvem (`/health`):** Indicador em tempo real no cabeçalho exibindo o status da API, conexão com o banco SQL e latência em milissegundos (`ms`), com detecção de *Cold Start*.
- **Dashboard Analítico de Estoque:** Cálculo automático de Total de Produtos, Unidades em Estoque, Valor Total em Estoque (`R$`) e Alertas de Reposição (itens com menos de 5 unidades).
- **Catálogo com Busca e Filtros Avançados:** Filtro por nome ou código SKU (`q`), categoria (`category_id`), faixa de preço (`min_price` e `max_price`), exibição de inativos (`include_inactive`) e paginação.
- **Autenticação de Operador (`/login`):** Login e cadastro integrados às rotas JWT (`POST /api/v1/auth/login`, `POST /api/v1/auth/register` e `GET /api/v1/auth/profile`).
- **Movimentação Transacional de Estoque (`IN` / `OUT`):** Modal para registrar entradas e saídas (`POST /api/v1/products/<id>/stock`) com tratamento do bloqueio de saldo insuficiente (`409 Conflict — INSUFFICIENT_STOCK`) e visualização do histórico auditável (`GET /api/v1/products/<id>/stock/movements`).
- **Gestão de Categorias (`/categorias`):** Listagem, busca, criação, edição e exclusão protegida contra remoção de categorias com produtos vinculados.

---

## 4. Variáveis de Ambiente e Deploy Contínuo na Vercel

Copie o arquivo `.env.example` para `.env.local` (ambiente local) ou configure no painel do provedor de nuvem (Vercel / Render):

| Variável | Exemplo Local | Exemplo Cloud (Produção) | Descrição |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | `https://https://fsa-hardware-api.onrender.com` | URL base da API REST Flask |

- **Deploy Contínuo na Vercel:** o repositório está conectado à **Vercel Frontend Cloud / Edge CDN** (`https://fsahardware.vercel.app`) com build e publicação automáticos a cada `push` na branch `main`, após validação do workflow `.github/workflows/ci.yml` (`tsc --noEmit`, `next build` e `docker build`).

---

## 5. Como Executar Localmente

### Pré-requisitos
- **Node.js 20+** e **npm**
- Backend `backend-api-rest` rodando em `http://localhost:8000`

### Passo a Passo

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente locais
cp .env.example .env.local

# 3. Iniciar servidor de desenvolvimento na porta 3000
npm run dev
```

Acesse **`http://localhost:3000`** no navegador.

### Execução com Docker (Multi-Stage Build)

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:8000 -t fsa-hardware-frontend .
docker run -p 3000:3000 fsa-hardware-frontend
```

---

## 6. Segurança de Borda, DNS (Registros Tipo A e CNAME), Escalabilidade (RPS) e Região

### Estratégia de DNS e Segurança Perimetral
- **MVP Ativo (Domínios Gerenciados):** Frontend publicado em `https://fsahardware.vercel.app` (`*.vercel.app`, CDN Edge Vercel) e Backend em `https://fsa-hardware-api.onrender.com` (`*.onrender.com`, Render Edge), ambos com certificado **HTTPS/TLS** automático (Let's Encrypt), proteção DDoS na borda, proxy `/proxy-api/*` no Next.js e política de **CORS (`CORS_ORIGINS=http://localhost:3000,https://fsahardware.vercel.app`)** restrita às origens autorizadas.
- **Arquitetura-Alvo com Domínio Customizado (`fsahardware.com.br`):**
  - **Domínio Raiz (`fsahardware.com.br` — Frontend):** via **Registro Tipo `A`** apontando para o Anycast IP da CDN Edge da Vercel (`76.76.21.21`).
  - **Subdomínios (`app.fsahardware.com.br` e `api.fsahardware.com.br`):** via **Registro Tipo `CNAME`** apontando respectivamente para `cname.vercel-dns.com` e `backend-api-rest-1.onrender.com`, protegidos por **WAF / DDoS Mitigation** na borda.

### Faixas de Carga (Ranges de RPS) e Escolha de Região (`sa-east-1` vs. `us-east-1`)

| Faixa de Requisições (RPS) | Fase | Infraestrutura Alocada |
|---|---|---|
| **1 a 15 RPS** | **Fase 1 — MVP (Free Tier)** | Frontend distribuído na **Vercel Edge CDN** + 1 container stateless no **Render Free (`us-east-1`)** + PostgreSQL no **Supabase Free (`sa-east-1` — São Paulo)** |
| **15 a 150 RPS** | **Fase 2 — Comercial** | Instância *Always-On* (**Render Starter**), 2 a 4 réplicas em autoscaling, conexão via **Supavisor Pooler (porta `6543`)** e cache **Redis** |
| **150 a 1.000+ RPS** | **Fase 3 — Alta Escala** | 4 a 10+ réplicas de containers co-localizadas em **`sa-east-1` (São Paulo)** junto ao PostgreSQL com **Read Replicas**, Multi-AZ e WAF dedicado |

---

## 7. FinOps, Estimativa Formal de Custos (AWS / GCP Calculator) e Cotas do Free Tier

### Limites Reais do Plano Gratuito Utilizado

| Provedor | Plano | Limites Gratuitos | Observações Operacionais |
|---|---|---|---|
| **Vercel (Hobby)** | Free (`US$ 0/mês`) | **100 GB/mês** de largura de banda<br> **1 milhão** de Edge Requests/mês<br> Deploy automático via GitHub<br> HTTPS / Certificado TLS automático | Sem *cold start* para assets estáticos na CDN Edge |
| **Render Web Service (API)** | Free (`US$ 0/mês`) | **512 MB RAM** / **0.1 vCPU**<br> **750 horas/mês** | Suspensão após 15 min inativo (*cold start* monitorado pelo badge de saúde do Frontend) |
| **Supabase PostgreSQL** | Free (`US$ 0/mês`) | **500 MB** de armazenamento<br> **5 GB/mês** de egress | Conexão segura via TLS (`sslmode=require`) |
| **GitHub Actions (CI/CD)** | Free (`US$ 0/mês`) | **Ilimitado** em repos públicos<br> **2.000 min/mês** em privados | Validação automática (`typecheck` + `next build` + `docker build` no Frontend; `ruff` + `pytest` + Docker no Backend) |

### Comparativo de Custos de Produção (PaaS Atual vs. [AWS Pricing Calculator](https://calculator.aws/#/estimate?id=4f74152dfe8da97c0ba2cb2b56cf27e276b4aa93) / [GCP Calculator](https://cloud.google.com/products/calculator/estimate-preview/CiRiNTViZGRjYi1iNTgxLTQ5MjctYjY2MS0zYjg4NDMwZWI0YjcQAQ%3D%3D))

Estimativa oficial para operação comercial contínua (*24/7 Always-On*, sem *cold start*, faixa de **15 a 150 RPS**):

| Camada | MVP Atual (Free Tier) | Produção PaaS (Vercel + Render + Supabase) | Equivalente AWS (`us-east-1` / `sa-east-1`) | Equivalente GCP (`us-east1`) |
|---|---|---|---|---|
| **Frontend (Next.js + CDN)** | **US$ 0,00/mês** | **US$ 0,00/mês** *(Hobby)* | **US$ 5,87/mês** *(S3 + CloudFront)* | **US$ 8,25/mês** *(Firebase App Hosting)* |
| **Backend API (Container Docker)** | **US$ 0,00/mês** | **US$ 7,00/mês** *(Render Starter 0.5 vCPU)* | **US$ 18,03/mês** *(AWS Fargate 24/7)* | **US$ 18,18/mês** *(Cloud Run min=1)* |
| **Banco Relacional (PostgreSQL)** | **US$ 0,00/mês** | **US$ 25,00/mês** *(Supabase Pro 8 GB)* | **US$ 15,88 (`us`) a US$ 31,10 (`sa`)/mês** *(RDS `db.t4g.micro`)* | **US$ 11,07/mês** *(Cloud SQL `db-f1-micro`)* |
| **Registry & Observabilidade** | **US$ 0,00/mês** | **US$ 0,00/mês** *(Incluso)* | **US$ 1,51/mês** *(ECR + CloudWatch)* | **US$ 0,45/mês** *(Artifact Registry)* |
| **Total Mensal Oficial** | **US$ 0,00 / mês** | **US$ 32,00 / mês** | **US$ 41,29 (`us`) a US$ 56,51 (`sa`) / mês** | **US$ 37,95 / mês** |

- **Links oficiais das estimativas:** [AWS (`us-east-1` — US$ 41,29)](https://calculator.aws/#/estimate?id=4f74152dfe8da97c0ba2cb2b56cf27e276b4aa93) · [AWS (`RDS sa-east-1` — US$ 56,51)](https://calculator.aws/#/estimate?id=33d882631cc4f839973344979dd1f40bd3110ad0) · [GCP (`us-east1` — US$ 37,95)](https://cloud.google.com/products/calculator/estimate-preview/CiRiNTViZGRjYi1iNTgxLTQ5MjctYjY2MS0zYjg4NDMwZWI0YjcQAQ%3D%3D)

### Previsibilidade Financeira (Prevenção contra Cobranças Inesperadas)
- **Hard Limit sem Cartão no Free Tier:** Vercel Hobby, Render Free e Supabase Free bloqueiam excedentes sem faturamento surpresa.
- **Alertas de Orçamento (*Billing Alerts*) e Limites por Código:** alertas em **50%, 80% e 100%** do orçamento mensal, teto de réplicas no autoscaling e paginação máxima (`MAX_PER_PAGE = 100`) evitando picos de *egress*.

---

## 8. Evidência Visual em Produção (Vercel)

Aplicação web publicada em **[https://fsahardware.vercel.app](https://fsahardware.vercel.app)** conectada à API Flask no Render e ao Supabase PostgreSQL, com o indicador `/health` (`API & DB: ONLINE | SQL OK`) ativo no cabeçalho:

![Interface Web em Produção na Vercel](docs/evidencias/fsahardware-vercel.png)

**Licença:** uso acadêmico.
