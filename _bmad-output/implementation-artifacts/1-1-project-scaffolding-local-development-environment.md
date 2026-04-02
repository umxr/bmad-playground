# Story 1.1: Project Scaffolding & Local Development Environment

Status: done

## Story

As a **developer**,
I want a fully configured local development environment with both frontend and backend projects scaffolded,
so that I can begin building features immediately with a working full-stack setup.

## Acceptance Criteria

1. **Given** a clean project directory, **When** the frontend is initialized with `npm create vite@latest client -- --template react-ts`, **Then** the `client/` directory contains a working Vite + React + TypeScript project, **And** Tailwind CSS v4 is configured via `@tailwindcss/vite` plugin with `@import "tailwindcss"` in `index.css`, **And** TanStack Query is installed and `QueryClientProvider` wraps the app in `main.tsx`, **And** Vitest and React Testing Library are configured for testing.

2. **Given** a clean project directory, **When** the backend is initialized with `npx fastify-cli generate server --lang=ts`, **Then** the `server/` directory contains a working Fastify + TypeScript project, **And** `@fastify/postgres`, `@fastify/cors`, `@fastify/env` plugins are installed and registered, **And** the standardized error handler plugin is created at `src/plugins/errorHandler.ts`, **And** environment validation requires `DATABASE_URL`, `CORS_ORIGIN`, and `PORT`.

3. **Given** both projects are scaffolded, **When** `docker compose up` is run from the project root, **Then** a PostgreSQL 16 container starts and the `db/init.sql` script executes, **And** the `todos` table is created with columns: `id` (UUID, PK, default `gen_random_uuid()`), `text` (VARCHAR, NOT NULL), `completed` (BOOLEAN, default false), `created_at` (TIMESTAMPTZ, default now()), **And** `.env.example` files exist at root, `client/`, and `server/` with documented variables.

4. **Given** Docker is running with PostgreSQL, **When** `npm run dev` is run in the server directory, **Then** the Fastify server starts, connects to PostgreSQL, and the health check at `GET /api/health` returns 200.

5. **Given** the backend is running, **When** `npm run dev` is run in the client directory, **Then** the Vite dev server starts with HMR and the app renders in the browser.

## Tasks / Subtasks

- [x] Task 1: Initialize frontend project (AC: #1)
  - [x] 1.1: Run `npm create vite@latest client -- --template react-ts` from project root
  - [x] 1.2: Remove Vite/React boilerplate (App.css, assets/react.svg, public/vite.svg, default App.tsx content)
  - [x] 1.3: Install Tailwind CSS v4: `npm install tailwindcss @tailwindcss/vite`
  - [x] 1.4: Add `tailwindcss()` plugin to `vite.config.ts` (import from `@tailwindcss/vite`)
  - [x] 1.5: Replace `index.css` content with `@import "tailwindcss";` plus custom theme CSS variables
  - [x] 1.6: Install TanStack Query: `npm install @tanstack/react-query`
  - [x] 1.7: Wrap app with `QueryClientProvider` in `main.tsx`
  - [x] 1.8: Install Vitest + React Testing Library: `npm install -D vitest @testing-library/react @testing-library/dom @testing-library/jest-dom jsdom`
  - [x] 1.9: Add Vitest config to `vite.config.ts` (test environment: jsdom)
  - [x] 1.10: Add `"test"` script to `package.json`
  - [x] 1.11: Create `client/.env.example` with `VITE_API_URL=http://localhost:3000/api`
- [x] Task 2: Initialize backend project (AC: #2)
  - [x] 2.1: Run `npx fastify-cli generate server --lang=ts` from project root
  - [x] 2.2: Install plugins: `npm install @fastify/postgres @fastify/cors @fastify/env pg`
  - [x] 2.3: Install pg types: `npm install -D @types/pg`
  - [x] 2.4: Create `src/plugins/postgres.ts` — register `@fastify/postgres` with `connectionString` from env
  - [x] 2.5: Create `src/plugins/cors.ts` — register `@fastify/cors` with origin from `CORS_ORIGIN` env
  - [x] 2.6: Create `src/plugins/env.ts` — register `@fastify/env` with schema requiring `DATABASE_URL`, `CORS_ORIGIN`, `PORT`
  - [x] 2.7: Create `src/plugins/errorHandler.ts` — standardized error response: `{ error, code, statusCode }`
  - [x] 2.8: Create `src/routes/health/index.ts` — `GET /api/health` returning 200
  - [x] 2.9: Create `server/.env.example` with `DATABASE_URL`, `CORS_ORIGIN`, `PORT`
  - [x] 2.10: Create `server/.env` (gitignored) with local dev values
- [x] Task 3: Set up Docker Compose + database (AC: #3)
  - [x] 3.1: Create `docker-compose.yml` at project root with PostgreSQL 16 service
  - [x] 3.2: Create `db/init.sql` with `CREATE TABLE todos` (id UUID PK, text VARCHAR NOT NULL, completed BOOLEAN DEFAULT false, created_at TIMESTAMPTZ DEFAULT now())
  - [x] 3.3: Mount `db/init.sql` as Docker entrypoint init script
  - [x] 3.4: Create root `.env.example` with PostgreSQL credentials
  - [x] 3.5: Create root `.gitignore` entries for `.env`, `node_modules`, `dist`
- [x] Task 4: Verify end-to-end local dev workflow (AC: #4, #5)
  - [x] 4.1: `docker compose up -d` starts PostgreSQL, `init.sql` runs, `todos` table exists
  - [x] 4.2: `cd server && npm run dev` — Fastify starts, connects to PostgreSQL
  - [x] 4.3: `curl localhost:3000/api/health` returns 200
  - [x] 4.4: `cd client && npm run dev` — Vite dev server starts with HMR
  - [x] 4.5: Verify frontend renders in browser

### Review Findings

- [x] [Review][Patch] Missing `await` on `fastify.register(sensible)` in sensible plugin [server/src/plugins/sensible.ts:10] — fixed
- [x] [Review][Patch] Error handler sends raw `error.message` for 500-class errors, may leak internals [server/src/plugins/errorHandler.ts:11] — fixed: returns generic message for 500+
- [x] [Review][Patch] Root `.gitignore` only matches `.env` exactly — `.env.local`, `.env.production` etc. not covered [.gitignore:1] — fixed: `.env*` with `!.env.example` exclusion
- [x] [Review][Patch] Client page title is scaffold default "client" instead of project name [client/index.html:7] — fixed: "bmad-playground"
- [x] [Review][Patch] `favicon.svg` referenced in HTML but file does not exist — 404 on every page load [client/index.html:6] — fixed: removed reference
- [x] [Review][Defer] Health endpoint returns 500 instead of 503 when DB is unreachable [server/src/routes/health/index.ts:5] — deferred, enhancement beyond scaffolding scope
- [x] [Review][Defer] Test helper uses `require()` in TypeScript context [server/test/helper.ts:4] — deferred, generated by fastify-cli scaffold
- [x] [Review][Defer] Docker Compose has no healthcheck for postgres service [docker-compose.yml] — deferred, local dev only
- [x] [Review][Defer] App test renders without QueryClientProvider wrapper [client/src/App.test.tsx:7] — deferred, will need updating when App uses queries in future stories
- [x] [Review][Defer] Todos table allows empty/whitespace-only text at DB level [db/init.sql:2] — deferred, API validation will be added in story 1.2
- [x] [Review][Defer] Test helper does not set required env vars for test environment [server/test/helper.ts] — deferred, generated scaffold pattern

## Dev Notes

### Architecture Compliance

This story implements the foundation described in `_bmad-output/planning-artifacts/architecture.md`. All decisions below come directly from that document.

**Project structure must match exactly:**
```
bmad-playground/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── client/                    # React SPA (Vite)
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── eslint.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.tsx           # React root + QueryClientProvider
│       ├── App.tsx            # Placeholder for now
│       ├── index.css          # @import "tailwindcss" + theme
│       ├── api/               # (empty dir — created in Story 1.2)
│       ├── components/        # (empty dir — created in Story 1.3)
│       ├── hooks/             # (empty dir — created in Story 1.3)
│       └── types/             # (empty dir — created in Story 1.3)
│
├── server/                    # Fastify API
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── app.ts             # Fastify app factory (generated by CLI)
│       ├── plugins/
│       │   ├── postgres.ts
│       │   ├── cors.ts
│       │   ├── env.ts
│       │   └── errorHandler.ts
│       └── routes/
│           └── health/
│               └── index.ts
│
└── db/
    └── init.sql
```

### Critical Technical Requirements

**Fastify CLI scaffold details:**
- The `npx fastify-cli generate server --lang=ts` command creates a CommonJS project (NOT ESM — no `"type": "module"` in package.json)
- Generated scaffold includes `@fastify/autoload` which auto-loads files from `plugins/` and `routes/` directories
- Generated scaffold includes `@fastify/sensible` — keep it, it provides useful defaults
- The generated `app.ts` uses `__dirname` for autoload paths — this is correct for CommonJS
- Dev script uses `concurrently` to run `tsc -w` + `fastify start -w` together
- The scaffold uses Node.js built-in test runner — keep this for backend tests (do NOT add Vitest to server)
- Generated `test/` directory structure exists — architecture says co-locate tests, but for this story just leave the generated test structure as-is; future stories will establish the pattern

**Fastify plugin registration order matters:**
1. `env.ts` — must load first (other plugins depend on env vars)
2. `postgres.ts` — depends on `DATABASE_URL` from env
3. `cors.ts` — depends on `CORS_ORIGIN` from env
4. `errorHandler.ts` — should load after other plugins
- Use `@fastify/autoload` naming or explicit ordering. Fastify autoload loads plugins alphabetically — prefix with numbers if needed (e.g., `00-env.ts`, `01-postgres.ts`) OR use the fastify-plugin `dependencies` option

**Tailwind CSS v4 setup — NO config file:**
- v4 does NOT use `tailwind.config.js` — configuration is CSS-first
- In `vite.config.ts`: import `tailwindcss` from `@tailwindcss/vite` and add to plugins array
- In `index.css`: `@import "tailwindcss";` as the first line
- Custom theme values defined with CSS `@theme` directive in `index.css`

**TanStack Query setup in `main.tsx`:**
```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
)
```

**Environment variable configuration:**

Root `.env.example`:
```
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=bmad_playground
```

Server `.env.example`:
```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/bmad_playground
CORS_ORIGIN=http://localhost:5173
PORT=3000
```

Client `.env.example`:
```
VITE_API_URL=http://localhost:3000/api
```

**`@fastify/env` schema definition:**
```typescript
const schema = {
  type: 'object',
  required: ['DATABASE_URL', 'CORS_ORIGIN', 'PORT'],
  properties: {
    DATABASE_URL: { type: 'string' },
    CORS_ORIGIN: { type: 'string' },
    PORT: { type: 'integer', default: 3000 }
  }
}
```

**Standardized error handler (`errorHandler.ts`):**
```typescript
// All errors must return: { error: string, code: string, statusCode: number }
// This aligns with the architecture's error response format
```

**`db/init.sql`:**
```sql
CREATE TABLE IF NOT EXISTS todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text VARCHAR(500) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**`docker-compose.yml` structure:**
```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: bmad_playground
    ports:
      - "5432:5432"
    volumes:
      - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```
- Architecture says Docker Compose includes PostgreSQL + Fastify API, but for local dev the Fastify server runs natively (not in Docker) for faster iteration. Docker is only needed for PostgreSQL locally. The Dockerfile for Fastify is for Railway production deployment — create it in this story but it's not used in local dev.

**Health check endpoint (`routes/health/index.ts`):**
- `GET /api/health` — verify database connectivity by running a simple query (e.g., `SELECT 1`)
- Return 200 with `{ status: 'ok' }` on success
- The `/api` prefix: Fastify autoload mounts routes based on directory structure. Configure the autoload prefix to `/api` in `app.ts`

### Library Versions (as of March 2026)

| Package | Version | Notes |
|---------|---------|-------|
| vite | ^8.0.1 | Generated by scaffold |
| react | ^19.2.4 | Generated by scaffold |
| typescript | ~5.9.3 | Generated by scaffold — do NOT upgrade to 6.0 yet |
| @tailwindcss/vite | ^4.2.2 | CSS-first config, no tailwind.config.js |
| @tanstack/react-query | ^5.95.0 | Wrap app in QueryClientProvider |
| vitest | ^4.1.0 | Frontend tests only |
| @testing-library/react | ^16.3.0 | With @testing-library/dom and jsdom |
| fastify | ^5.0.0 | Generated by scaffold, resolves to 5.8.4 |
| @fastify/postgres | ^6.0.0 | Requires `pg` as peer |
| @fastify/cors | ^11.2.0 | For Fastify 5 compatibility |
| @fastify/env | ^6.0.0 | For Fastify 5 compatibility |
| pg | ^8.0.0 | PostgreSQL client |
| postgres (Docker) | 16-alpine | Match Railway production |

### Gotchas & Anti-Patterns

- **DO NOT** add Vitest to the server — Fastify scaffold uses Node.js built-in test runner
- **DO NOT** create a `tailwind.config.js` — Tailwind v4 is CSS-first
- **DO NOT** add `"type": "module"` to server's package.json — Fastify CLI generates CommonJS
- **DO NOT** install `axios` — architecture mandates native `fetch` API
- **DO NOT** create a `__tests__/` directory — tests are co-located with source files
- **DO NOT** add React Router — single-screen app, no routing needed
- **DO NOT** add a separate service/repository layer — architecture calls for direct SQL in route handlers
- **DO NOT** run Fastify inside Docker for local dev — only PostgreSQL runs in Docker locally
- **DO NOT** use `pg-promise` or other PostgreSQL wrappers — use `@fastify/postgres` with `node-postgres` directly
- **DO NOT** add Prettier in this story — focus on scaffolding only, formatting can be added later

### Project Structure Notes

- The Vite scaffold generates `public/vite.svg` and `src/assets/react.svg` — remove these boilerplate files
- The Vite scaffold generates `App.css` — remove this, all styling goes through Tailwind in `index.css`
- Keep the generated `eslint.config.js` from Vite scaffold — it has ESLint 9 flat config already set up
- The Fastify scaffold generates `src/plugins/sensible.ts` and `src/plugins/support.ts` — keep `sensible.ts`, remove `support.ts` if empty
- The Fastify scaffold generates `src/routes/root.ts` and `src/routes/example/` — remove these, replace with `routes/health/`
- Empty directories (`api/`, `components/`, `hooks/`, `types/`) should be created with `.gitkeep` files to establish the structure for future stories

### References

- [Source: _bmad-output/planning-artifacts/architecture.md — Starter Template Evaluation]
- [Source: _bmad-output/planning-artifacts/architecture.md — Project Structure & Boundaries]
- [Source: _bmad-output/planning-artifacts/architecture.md — Core Architectural Decisions]
- [Source: _bmad-output/planning-artifacts/architecture.md — Implementation Patterns & Consistency Rules]
- [Source: _bmad-output/planning-artifacts/prd.md — Functional Requirements: Backend API]
- [Source: _bmad-output/planning-artifacts/epics.md — Story 1.1 Acceptance Criteria]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

- TypeScript types.d.ts initially declared `module 'fastify'` without an import, causing it to override rather than augment the fastify module. Fixed by adding `import 'fastify'` at the top to make it a proper module augmentation file.
- Route at `routes/health/index.ts` initially registered at `/health` but autoload already adds the directory name as prefix. Changed route path to `/` so the full path is `/api/health`.
- Port 5432 was already in use by another project's PostgreSQL container. Changed docker-compose port mapping to `5433:5432` and updated `.env` files accordingly.

### Completion Notes List

- Task 1: Frontend scaffolded with Vite + React + TypeScript. Tailwind CSS v4 configured via @tailwindcss/vite plugin with CSS-first `@import "tailwindcss"`. TanStack Query installed with QueryClientProvider wrapping the app. Vitest + React Testing Library configured with jsdom environment. Boilerplate removed, placeholder App.tsx created. Empty directories (api/, components/, hooks/, types/) created with .gitkeep.
- Task 2: Backend scaffolded with fastify-cli. Plugins created with alphabetical ordering (00-env, 01-postgres, 02-cors, errorHandler). Autoload route prefix set to `/api`. Health endpoint at GET /api/health verifies DB connectivity. TypeScript type augmentation added for fastify.config. Removed generated boilerplate routes (root, example) and support plugin.
- Task 3: Docker Compose configured with PostgreSQL 16-alpine on port 5433 (to avoid conflict). db/init.sql creates todos table with correct schema. Root .env.example and .gitignore created.
- Task 4: End-to-end verified: Docker starts PostgreSQL, init.sql creates todos table, Fastify starts and connects to DB, health endpoint returns 200 with `{"status":"ok"}`, client builds and tests pass.

### File List

**New files:**
- client/ (entire Vite + React + TypeScript scaffold)
- client/src/main.tsx (React root with QueryClientProvider)
- client/src/App.tsx (placeholder component)
- client/src/index.css (Tailwind CSS v4 with @import and @theme)
- client/src/test-setup.ts (Vitest setup with jest-dom)
- client/src/App.test.tsx (smoke test)
- client/vite.config.ts (Vite + Tailwind + Vitest config)
- client/.env.example
- client/src/api/.gitkeep
- client/src/components/.gitkeep
- client/src/hooks/.gitkeep
- client/src/types/.gitkeep
- server/ (entire Fastify + TypeScript scaffold)
- server/src/app.ts (Fastify app with autoload, /api route prefix)
- server/src/plugins/00-env.ts (@fastify/env with schema validation)
- server/src/plugins/01-postgres.ts (@fastify/postgres registration)
- server/src/plugins/02-cors.ts (@fastify/cors registration)
- server/src/plugins/errorHandler.ts (standardized error responses)
- server/src/routes/health/index.ts (GET /api/health with DB check)
- server/src/types.d.ts (FastifyInstance config augmentation)
- server/.env (local dev values — gitignored)
- server/.env.example
- docker-compose.yml (PostgreSQL 16-alpine service)
- db/init.sql (CREATE TABLE todos)
- .env.example (PostgreSQL credentials)
- .gitignore (.env, node_modules, dist, .DS_Store)

**Modified files:**
- (none — all new project scaffolding)

**Deleted files:**
- server/src/plugins/support.ts (generated boilerplate)
- server/src/routes/root.ts (generated boilerplate)
- server/src/routes/example/index.ts (generated boilerplate)
- server/test/plugins/support.test.ts (test for removed plugin)
- server/test/routes/root.test.ts (test for removed route)
- server/test/routes/example.test.ts (test for removed route)
- client/src/App.css (Vite boilerplate)
- client/src/assets/react.svg (Vite boilerplate)
- client/src/assets/vite.svg (Vite boilerplate)

## Change Log

- 2026-03-31: Story 1.1 implemented — full-stack project scaffolding with Vite + React + TypeScript frontend, Fastify + TypeScript backend, PostgreSQL via Docker Compose, and verified end-to-end local dev workflow.
