# Mundial 2026 Tracker

Aplicação web para acompanhar o FIFA World Cup 2026 em tempo real — jogos, resultados, grupos, equipas, jogadores e eventos de jogo. Backend gerido pelo **Rayfin SDK** no **Microsoft Fabric**.

**URL de produção:** `https://proud-flora-bc1bb11603-westeurope.webapp.fabricapps.net`

---

## Funcionalidades

| Área | O que faz |
| --- | --- |
| **Início** | Próximos jogos e resultados recentes com destaques |
| **Jogos** | Calendário completo filtrado por fase/grupo; modal de detalhe com eventos (golos, cartões, substituições) |
| **Grupos** | Classificações de todos os grupos da fase de grupos |
| **Equipas** | Fichas das 48 seleções com elenco, foto dos jogadores e estatísticas |
| **Jogadores** | Listagem global de jogadores com foto e dados de perfil |
| **Admin** | Histórico de execuções dos notebooks de ingestão; botão "Executar agora" (requer configuração — ver secção Admin) |

**Autenticação:** Entra ID via Fabric SSO. Funciona em modo embebido no portal Fabric (iframe + `postMessage`) ou em acesso direto ao URL (botão "Entrar com Fabric").

---

## Arquitetura

```text
┌─────────────────────────────────────────────────────────────┐
│  Microsoft Fabric Workspace (WorldCup26)                    │
│                                                             │
│  ┌───────────────────┐   ┌──────────────────────────────┐  │
│  │  Rayfin Fabric App│   │  Notebooks PySpark           │  │
│  │  ┌─────────────┐  │   │  00_shared_connections       │  │
│  │  │  React SPA  │  │   │  01_load_teams_and_stadiums  │  │
│  │  │  (Vite)     │  │   │  02_sync_fixtures            │  │
│  │  └──────┬──────┘  │   │  03_sync_standings           │  │
│  │         │ SDK     │   │  04_sync_match_events        │  │
│  │  ┌──────▼──────┐  │   └──────────────┬───────────────┘  │
│  │  │ Rayfin API  │  │                  │ INSERT/UPDATE     │
│  │  │ (GraphQL)   │  │   ┌──────────────▼───────────────┐  │
│  │  └──────┬──────┘  │   │  Fabric SQL Database         │  │
│  │         │         │   │  dbo.Teams, dbo.Matches,     │  │
│  │  ┌──────▼──────┐  │   │  dbo.IngestionRuns, …        │  │
│  │  │ Fabric SQL  ◄──┼───┘                              │  │
│  │  │  Database   │  │                                  │  │
│  │  └─────────────┘  │                                  │  │
│  └───────────────────┘                                  │  │
│                                                             │
│  Dados: API-Sports (league=1&season=2026)                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Estrutura do Projeto

```text
mundial2026/
├── fabric/
│   └── notebooks/
│       ├── 00_shared_connections.ipynb   # Conexões partilhadas + start_run/finish_run
│       ├── 01_load_teams_and_stadiums.ipynb
│       ├── 02_sync_fixtures.ipynb
│       ├── 03_sync_standings.ipynb
│       └── 04_sync_match_events.ipynb
│
├── rayfin/
│   ├── data/
│   │   ├── schema.ts          # Registo de todas as entidades
│   │   ├── Team.ts
│   │   ├── Stadium.ts
│   │   ├── Match.ts
│   │   ├── GroupStanding.ts
│   │   ├── Player.ts
│   │   ├── MatchEvent.ts
│   │   └── IngestionRun.ts
│   ├── functions/
│   │   ├── src/
│   │   │   ├── function_app.ts   # UDFs: runNotebook, refreshRunStatuses, listSchedules
│   │   │   └── types.ts          # AppFunctionsSchema (gerado por typegen)
│   │   ├── package.json
│   │   ├── host.json
│   │   ├── tsconfig.json
│   │   └── microsoft-fabric-user-data-functions-0.1.0.tgz  # SDK local (não está no npm)
│   ├── rayfin.yml             # Configuração do backend Rayfin
│   ├── .env.example           # Template de variáveis (sem secrets)
│   └── tsconfig.json
│
├── src/
│   ├── components/
│   │   ├── MatchDetailModal.tsx
│   │   ├── PlayerPhoto.tsx
│   │   └── TeamFlag.tsx
│   ├── hooks/
│   │   ├── useFabricAuth.ts
│   │   ├── useMatches.ts
│   │   ├── useMatchEvents.ts
│   │   ├── useTeams.ts
│   │   ├── usePlayers.ts
│   │   ├── useGroupStandings.ts
│   │   └── useIngestionRuns.ts
│   ├── lib/
│   │   ├── client.ts           # RayfinClient configurado com schema + functions schema
│   │   ├── functionsSchema.ts  # Tipos das UDFs (espelho de rayfin/functions/src/types.ts)
│   │   ├── format.ts
│   │   └── matchEvents.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── MatchesPage.tsx
│   │   ├── GroupsPage.tsx
│   │   ├── TeamsPage.tsx
│   │   ├── PlayersPage.tsx
│   │   └── AdminPage.tsx
│   ├── App.tsx
│   ├── App.css
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Modelo de dados

| Entidade | Campos principais |
| --- | --- |
| `Team` | `name`, `country`, `group`, `confederation`, `logoUrl`, `externalId` |
| `Stadium` | `name`, `city`, `country`, `capacity`, `externalId` |
| `Match` | `homeTeam`, `awayTeam`, `stadium`, `kickoff`, `phase`, `group`, `status`, `homeScore`, `awayScore` |
| `GroupStanding` | `team`, `group`, `played`, `wins`, `draws`, `losses`, `goalsFor`, `goalsAgainst`, `points` |
| `Player` | `name`, `team`, `position`, `number`, `nationality`, `photoUrl` |
| `MatchEvent` | `match`, `team`, `type` (goal/card/substitution), `minute`, `player` |
| `IngestionRun` | `notebook`, `status`, `trigger`, `triggeredBy`, `startedAt`, `finishedAt`, `durationSeconds`, `errorMessage` |

---

## Pré-requisitos

| Requisito | Versão / Detalhe |
| --- | --- |
| Node.js | 20 LTS |
| npm | 10+ |
| Docker Desktop | Necessário para dev local (SQL Server) |
| Microsoft Fabric Capacity | F2+ ou trial de 60 dias |
| Fabric workload | **Fabric Apps (preview)** ativado pelo admin do tenant |
| API-Sports | Chave de API (`https://api-sports.io`) para a ingestão de dados |

> Para ativar Fabric Apps: **Fabric Admin Portal → Tenant Settings → Fabric Apps (preview)**.

---

## Setup Local (Desenvolvimento)

### 1. Clonar e instalar dependências

```bash
git clone <URL_DO_REPO>
cd mundial2026
npm install
```

### 2. Instalar o Rayfin CLI (uma vez por máquina)

```bash
npm i -g @microsoft/rayfin-cli
```

### 3. Autenticar no Fabric

```bash
npx rayfin login
# Abre o browser — faz login com a conta que tem acesso ao workspace
npx rayfin login status  # confirmar
```

### 4. Configurar variáveis de ambiente locais

O ficheiro `.env.local` é gerado automaticamente depois do primeiro deploy:

```bash
npx rayfin env --framework vite
# Cria/atualiza .env.local com as variáveis VITE_* do workspace de produção
```

Para desenvolver com o backend local (Docker + SQL Server local):

```bash
cp rayfin/.env.example rayfin/.env
# Editar rayfin/.env se necessário (por defeito aponta para localhost:4000)
```

### 5. Correr localmente

```bash
npm run dev
```

O Rayfin inicia um SQL Server local via Docker e expõe a API em `http://localhost:4000`.
O frontend Vite corre em `http://localhost:5173`.

> **Nota:** Os dados não são gerados localmente. A tabela estará vazia a não ser que apontes o `.env.local` para o backend de produção ou corras os notebooks manualmente.

---

## Deploy para Microsoft Fabric

### Primeiro deploy (criar o item no workspace)

```bash
npx rayfin up --workspace-id <ID_DO_WORKSPACE>
```

O CLI:

- Cria o item Fabric App no workspace
- Provisiona SQL Database, Entra ID auth, GraphQL API e static hosting
- Faz build do frontend (`npm run build`) e faz deploy
- Escreve `rayfin/.env` com as variáveis do workspace

### Redeploy (após alterações)

```bash
npx rayfin up
```

### Só o schema da base de dados (após adicionar/alterar entidades)

```bash
npx rayfin up db apply
```

### Só o frontend (após alterar `src/`)

```bash
npx rayfin up staticapp deploy
```

### Preview sem efetuar alterações

```bash
npx rayfin up --dry-run --verbose
```

---

## Ingestão de Dados (Notebooks)

Os notebooks estão em `fabric/notebooks/` e devem ser importados para o workspace Fabric.

### Notebook partilhado — `00_shared_connections`

Centraliza a ligação ao SQL Database e à API-Sports, e as funções de histórico:

- `get_connection()` — devolve uma conexão `pyodbc` ao Fabric SQL Database
- `api_get(path, params)` — chama a API-Sports com autenticação
- `start_run(notebook, trigger='scheduled')` — insere uma linha em `dbo.IngestionRuns` com `status='running'`; devolve o `run_id`
- `finish_run(run_id, status, error=None)` — atualiza a linha com duração e estado final

### Configurar os segredos nos notebooks

No workspace Fabric, cria as variáveis de ambiente (ou usa Fabric Key Vault):

| Variável | Valor |
| --- | --- |
| `SQL_CONNECTION_STRING` | Connection string do Fabric SQL Database |
| `API_SPORTS_KEY` | Chave da API-Sports |

### Ordem de execução inicial

```text
00_shared_connections            (sem execução direta — é importado pelos outros)
01_load_teams_and_stadiums   →   popula Team e Stadium
02_sync_fixtures             →   popula/atualiza Match
03_sync_standings            →   popula/atualiza GroupStanding
04_sync_match_events         →   popula/atualiza MatchEvent e Player
```

### Agendamento

Configura um **Fabric Data Pipeline** no workspace para executar os notebooks de sync (02–04) de forma periódica:

- Durante a fase de grupos: a cada 30 minutos durante o dia de jogos
- Fora de dias de jogos: 1×/dia

---

## Área de Administração

A tab **Admin** da aplicação mostra:

- O **histórico de execuções** de todos os notebooks (tabela `IngestionRun`) com estado, origem, duração e mensagem de erro
- O botão **"Executar agora"** para disparar um notebook manualmente

### Estado atual do botão "Executar agora"

O botão está implementado mas requer que as **Rayfin Functions (TypeScript UDF)** estejam ativas no workspace. Atualmente devolvem erro porque o runtime TypeScript não está disponível neste workspace/capacity.

O código está pronto em `rayfin/functions/` e ficará operacional quando o suporte for ativado.

### Passos para ativar o "Executar agora"

#### 1. Preencher os Item IDs dos notebooks

No portal Fabric, abrir cada notebook e copiar o GUID do URL.
Editar `rayfin/functions/src/function_app.ts`:

```ts
const NOTEBOOK_ITEM_IDS: Record<string, string> = {
  '01_load_teams_and_stadiums': '<GUID_DO_NOTEBOOK>',
  '02_sync_fixtures':           '<GUID_DO_NOTEBOOK>',
  '03_sync_standings':          '<GUID_DO_NOTEBOOK>',
  '04_sync_match_events':       '<GUID_DO_NOTEBOOK>',
};
```

#### 2. Criar um App Registration (Service Principal)

No **Azure Portal → Entra ID → App registrations**:

1. Novo registo → nome, por exemplo `mundial2026-sp`
2. Copiar **Directory (tenant) ID** e **Application (client) ID**
3. **Certificates & secrets → New client secret** → copiar o valor

#### 3. Autorizar o Service Principal no Fabric

No **Fabric Admin Portal → Tenant Settings**:

- Ativar: **"Service principals can use Fabric APIs"**

No workspace Fabric:

- **Settings → Manage access → Add → procurar o SP → Contributor**

#### 4. Configurar as credenciais

Em `rayfin/functions/local.settings.json` (dev local):

```json
{
  "Values": {
    "FABRIC_TENANT_ID": "<tenant-id>",
    "FABRIC_CLIENT_ID": "<client-id>",
    "FABRIC_CLIENT_SECRET": "<client-secret>"
  }
}
```

Nas definições da Fabric App (produção): adicionar os mesmos três valores como Application Settings.

#### 5. Ativar as functions e fazer deploy

Em `rayfin/rayfin.yml`:

```yaml
services:
  functions:
    enabled: true
```

```bash
npx rayfin up
```

---

## Limitações Conhecidas

| Limitação | Detalhe |
| --- | --- |
| **"Executar agora" não funciona** | Rayfin TypeScript UDFs não estão disponíveis neste workspace/capacity. O código está pronto — aguarda ativação da feature no workspace. |
| **Execuções agendadas "stuck at running"** | Se um notebook falhar a meio (antes de `finish_run`), a linha fica com `status='running'` indefinidamente. O botão "Atualizar estados" corrige runs manuais (que têm `jobInstanceId`) mas não runs agendados. Monitorizar falhas no portal Fabric / Data Pipeline. |
| **Admin tab sem controlo de acesso** | O separador Admin é visível para todos os utilizadores autenticados. Não existe RBAC na camada de dados do Rayfin para restringir acesso. |
| **Sem dados locais** | A base de dados local (dev) começa vazia. É necessário apontar `.env.local` para o backend de produção ou correr os notebooks no workspace Fabric para ter dados. |
| **Docker obrigatório em dev** | O Rayfin usa Docker para subir um SQL Server local. Sem Docker, `npm run dev` falha. |
| **Agendamentos read-only na Admin** | A secção de agendamentos mostra os schedules configurados no Fabric (via Fabric REST API) mas não permite criar/editar — isso é feito diretamente no portal Fabric. |

---

## Variáveis de Ambiente

### `.env.local` (frontend — gerado por `rayfin env --framework vite`)

| Variável | Descrição |
| --- | --- |
| `VITE_RAYFIN_API_URL` | URL do Rayfin backend (Fabric ou localhost:4000 em dev) |
| `VITE_RAYFIN_PUBLISHABLE_KEY` | Chave pública do Rayfin (não é um secret) |
| `VITE_FABRIC_ITEM_ID` | ID do item Fabric App |
| `VITE_FABRIC_WORKSPACE_ID` | ID do workspace Fabric |
| `VITE_FABRIC_TENANT_ID` | ID do tenant Entra ID |
| `VITE_FABRIC_PORTAL_URL` | URL base do portal Fabric |
| `VITE_RAYFIN_FUNCTIONS_URL` | (Opcional) URL das Rayfin Functions; omitir usa o padrão do `baseUrl` |

### `rayfin/functions/local.settings.json` (dev local das functions)

| Variável | Descrição |
| --- | --- |
| `FABRIC_TENANT_ID` | Tenant ID do Entra ID |
| `FABRIC_CLIENT_ID` | Client ID do App Registration |
| `FABRIC_CLIENT_SECRET` | Client secret do App Registration |

> **Estes ficheiros nunca devem ser commitados.** Estão no `.gitignore`.

---

## Comandos de Referência

```bash
# Dev
npm run dev                          # Frontend + backend local
npm run build                        # Build de produção

# Rayfin CLI
npx rayfin login                     # Autenticar
npx rayfin up                        # Deploy completo
npx rayfin up --dry-run --verbose    # Preview do deploy
npx rayfin up db apply               # Só schema da DB
npx rayfin up staticapp deploy       # Só o frontend
npx rayfin env --framework vite      # Regenerar .env.local
npx rayfin login status              # Ver estado da sessão
```

---

## Recursos

- [Rayfin CLI Reference](https://learn.microsoft.com/en-us/fabric/apps/cli-reference)
- [Rayfin Data Models](https://learn.microsoft.com/en-us/fabric/apps/data-models)
- [Fabric Apps Project Structure](https://learn.microsoft.com/en-us/fabric/apps/project-structure)
- [Fabric REST API — Jobs](https://learn.microsoft.com/en-us/rest/api/fabric/core/job-scheduler)
- [API-Sports Documentação](https://www.api-football.com/documentation-v3)
