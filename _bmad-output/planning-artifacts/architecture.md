---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-03-27'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
workflowType: 'architecture'
project_name: 'bmad-playground'
user_name: 'Umar'
date: '2026-03-26'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
22 requirements across 5 categories, all centered on a single data entity (Todo item) with four fields (id, text, completed status, creation timestamp). The functional surface is deliberately minimal — CRUD operations, state persistence, and clear UI feedback. No search, no filtering, no sorting, no categorization in MVP.

**Non-Functional Requirements:**
Performance is the dominant architectural driver:
- Sub-100ms perceived UI response for all actions → requires optimistic updates
- <50ms API response time → requires lightweight backend with minimal overhead
- <1s page load → requires small bundle, no heavy dependencies
- Zero layout shift → requires predictable component sizing

Security is minimal but present: input sanitization, CORS restrictions, dependency hygiene. No auth means no session management, no token handling, no user isolation concerns.

Reliability requires transactional data consistency and graceful degradation on network failures without full page reloads.

**Scale & Complexity:**

- Primary domain: Full-stack web application (SPA + REST API)
- Complexity level: Low
- Estimated architectural components: ~5 frontend components, ~5 API endpoints, 1 database table

### Technical Constraints & Dependencies

- **Single-page application** — client-side rendering, no SSR required (no SEO needs)
- **Single data entity** — one table/collection with minimal schema (text, completed, timestamp)
- **No authentication** — no user model, no sessions, no authorization layer
- **No offline support** — assumes network connectivity
- **No real-time sync** — standard request/response, no WebSocket in MVP
- **Browser support** — latest Chrome, Firefox, Safari, Edge only
- **Solo developer** — architecture must prioritize readability and simplicity over scalability patterns

### Cross-Cutting Concerns Identified

1. **Optimistic Update Pattern** — Every mutation (add, complete, uncomplete, delete) follows the same sequence: immediate UI update → API call → confirm or revert. This pattern must be consistently implemented across all task operations and shapes the frontend state management approach.
2. **Inline Error Handling** — Errors are local to the action that triggered them, never global. The InlineError component appears below the failed element with calm language and retry capability. This pattern affects every component that makes API calls.
3. **Input Validation** — Dual-layer: frontend prevents empty/whitespace submissions silently; API validates and sanitizes all incoming data to prevent injection. Validation logic must be consistent across both layers.
4. **Responsive Adaptation** — Two breakpoints (mobile <640px, desktop 640px+) with minimal differences: spacing, auto-focus behavior, and delete button visibility (hover vs always-visible). No layout changes.
5. **Transition Consistency** — All visual state transitions capped at 150ms using CSS transitions. Must respect `prefers-reduced-motion` media query.

## Starter Template Evaluation

### Technical Preferences

- **Language:** TypeScript (frontend and backend)
- **Frontend:** React (SPA, client-rendered)
- **Backend:** Fastify (REST API)
- **Database:** PostgreSQL (direct SQL via `@fastify/postgres`)
- **Deployment:** Railway with Docker containerization
- **Styling:** Tailwind CSS v4 (from UX specification)

### Primary Technology Domain

Full-stack web application (separate SPA + API) based on project requirements analysis. No SSR, no monorepo framework — two independent packages sharing a TypeScript language.

### Starter Options Considered

**Option A: Official Vite + Fastify starters (selected)**
Minimal, well-maintained official scaffolding tools. Each generates a clean starting point with TypeScript configured. Requires manual addition of project-specific tooling (Tailwind, database plugin, Docker) but results in a codebase with zero unnecessary dependencies.

**Option B: DriftOS/fastify-starter (rejected)**
Community full-stack starter with Prisma, Prometheus, Grafana, JWT, rate limiting, Swagger, and Docker. Rejected because the included tooling (auth, monitoring, metrics, ORM) directly contradicts the project's simplicity goals and would violate the PRD's "resist abstraction until needed" principle.

### Selected Starters

#### Frontend: Vite + React + TypeScript

**Initialization Command:**

```bash
npm create vite@latest client -- --template react-ts
```

**What it provides:**
- Vite 8.0 build tooling with HMR
- React 19.2 with TypeScript 5.9
- ESLint 9 flat config with React hooks plugin
- Triple tsconfig setup (root, app, node)

**What to add:**
- Tailwind CSS v4 (`@tailwindcss/vite` plugin — no config file needed in v4)
- Vitest + React Testing Library (testing)
- Prettier (formatting)

#### Backend: Fastify + TypeScript

**Initialization Command:**

```bash
fastify generate server --lang=ts
```

**What it provides:**
- Fastify 5.8 with TypeScript
- Auto-load plugin architecture (`plugins/`, `routes/`)
- Node.js built-in test runner
- Pino structured logging

**What to add:**
- `@fastify/postgres` 6.0 (PostgreSQL connection via `node-postgres`)
- `@fastify/cors` (frontend origin access)
- `@fastify/env` (environment variable validation)
- Dockerfile + docker-compose.yml (PostgreSQL service + API)
- ESLint + Prettier

### Architectural Decisions Provided by Starters

**Language & Runtime:**
TypeScript on both sides. Frontend compiled by Vite/esbuild, backend compiled by TypeScript compiler. Shared language reduces context-switching for solo developer.

**Styling Solution:**
Tailwind CSS v4 via `@tailwindcss/vite` plugin. No `tailwind.config.js` needed — v4 uses CSS-first configuration with `@import "tailwindcss"`. Custom theme values defined in CSS.

**Build Tooling:**
Frontend: Vite 8 (esbuild for dev, Rollup for production). Backend: TypeScript compiler (`tsc`). Both produce optimized output with minimal configuration.

**Testing Framework:**
Frontend: Vitest (native Vite integration, same config). Backend: Node.js built-in test runner (zero dependency). E2E: to be determined in architecture decisions.

**Code Organization:**
Frontend: `src/` with component files. Backend: `src/plugins/` for Fastify plugins, `src/routes/` for API endpoints, auto-loaded by `@fastify/autoload`.

**Development Experience:**
Frontend: Vite dev server with instant HMR. Backend: `fastify-cli` with watch mode and pretty-printed Pino logs. Docker Compose for local PostgreSQL.

**Note:** Project initialization using these commands should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Data modeling and migration approach
- API validation strategy
- Frontend state management for optimistic updates
- Docker + deployment configuration

**Important Decisions (Shape Architecture):**
- Error response format standardization
- Environment configuration strategy
- Data fetching approach

**Deferred Decisions (Post-MVP):**
- API documentation (Swagger/OpenAPI)
- Rate limiting
- CI/CD pipeline (GitHub Actions)
- Caching strategy
- Real-time sync (WebSocket/SSE)

### Data Architecture

**Database:** PostgreSQL via `@fastify/postgres` 6.0 (connection pooling provided by `node-postgres` `Pool`).

**Schema:** Single `todos` table:
- `id` — UUID, primary key, server-generated
- `text` — VARCHAR, not null, sanitized
- `completed` — BOOLEAN, default false
- `created_at` — TIMESTAMP WITH TIME ZONE, default now()

**Migration Strategy:** Manual SQL init script (`init.sql`). A single table does not justify migration tooling. If Phase 2 adds schema changes, introduce `node-pg-migrate` at that point.

**Validation:** Fastify built-in JSON Schema validation on route definitions. Request bodies and response shapes are validated declaratively — no additional library (TypeBox, Zod) needed. JSON Schema is native to Fastify and generates automatic 400 responses for invalid input.

### Authentication & Security

**Authentication:** None in MVP. No user model, no sessions, no tokens.

**CORS:** `@fastify/cors` configured to allow only the frontend origin. Wildcard not permitted even in development.

**Input Sanitization:** JSON Schema validation rejects malformed input at the route level. Text content is parameterized in SQL queries (via `$1` placeholders in `node-postgres`) — no string interpolation, preventing SQL injection.

**Rate Limiting:** Deferred. Single user, no public API exposure.

### API & Communication Patterns

**API Style:** RESTful JSON API. Five endpoints:

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/todos` | Retrieve all todos |
| POST | `/api/todos` | Create a new todo |
| PATCH | `/api/todos/:id` | Update todo completion status |
| DELETE | `/api/todos/:id` | Delete a todo |
| GET | `/api/health` | Health check for Railway |

**Error Response Format:** Standardized JSON shape across all endpoints:
```json
{ "error": "Human-readable message", "code": "ERROR_CODE", "statusCode": 400 }
```

**API Documentation:** Deferred. Personal tool — the five endpoints are self-documenting.

### Frontend Architecture

**State Management:** TanStack Query (React Query) for all server state. Provides:
- Built-in optimistic update pattern via `onMutate` / `onError` / `onSettled` mutation hooks
- Automatic cache invalidation after mutations
- Loading and error states per query/mutation
- Retry logic with configurable backoff

React `useState` used only for UI-local state (input field text). No global state library needed.

**Data Fetching:** Native `fetch` API. No axios — unnecessary for simple JSON requests to a single API.

**Routing:** None. Single-screen application with no navigation. No router dependency in MVP.

**Component Architecture:** Five components as defined in UX spec (TaskInput, TaskItem, TaskList, InlineError, EmptyState). TaskList owns the TanStack Query hooks and passes data/callbacks down. Presentational components receive props only.

### Infrastructure & Deployment

**Local Development:**
- `docker-compose.yml` with two services: PostgreSQL 16 + Fastify API
- Frontend runs via `vite dev` (outside Docker — HMR is faster native)
- API connects to Dockerized PostgreSQL

**Production Deployment (Railway):**
- Backend: Docker container (Fastify API) with `Dockerfile`
- Frontend: Static assets (Vite build output) deployed as a separate Railway service or static site
- Database: Railway-managed PostgreSQL instance

**Environment Configuration:**
- Backend: `@fastify/env` validates required variables (`DATABASE_URL`, `CORS_ORIGIN`, `PORT`)
- Frontend: Vite `import.meta.env.VITE_API_URL` for API base URL

**CI/CD:** Deferred. Railway auto-deploys from Git push. GitHub Actions can be added in Phase 2 for test automation.

**Monitoring:** Pino structured JSON logs (Fastify built-in). Railway provides log aggregation. No custom monitoring in MVP.

### Decision Impact Analysis

**Implementation Sequence:**
1. Docker Compose + PostgreSQL + init.sql (data layer must exist first)
2. Fastify API scaffolding + routes + JSON Schema validation
3. Vite + React scaffolding + Tailwind CSS v4
4. TanStack Query integration + optimistic update hooks
5. Component build-out following UX spec order

**Cross-Component Dependencies:**
- TanStack Query mutation hooks depend on API error response format being consistent
- Optimistic update revert logic depends on JSON Schema validation catching errors at the API boundary
- Frontend `VITE_API_URL` depends on backend CORS configuration matching
- Docker Compose PostgreSQL service must match Railway PostgreSQL version (16)

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** 4 major categories where AI agents could make divergent choices — naming, structure, formats, and process flows.

### Naming Patterns

**Database Naming Conventions:**
- Tables: `snake_case`, plural — `todos`
- Columns: `snake_case` — `created_at`, `completed`
- Indexes: `idx_{table}_{column}` — `idx_todos_created_at`
- Primary keys: `id` (UUID)
- No prefixes on foreign keys in MVP (single table)

**API Naming Conventions:**
- Endpoints: plural nouns, lowercase — `/api/todos`, `/api/todos/:id`
- Route parameters: `:id` format (Fastify convention)
- JSON fields: `camelCase` — `createdAt`, `statusCode`
- The API translates between database `snake_case` and JSON `camelCase`

**Code Naming Conventions:**
- React components: `PascalCase` file and export — `TaskItem.tsx`, `export function TaskItem`
- TypeScript files (non-component): `camelCase` — `useTodos.ts`, `apiClient.ts`
- Functions: `camelCase` — `createTodo`, `toggleComplete`
- Constants: `UPPER_SNAKE_CASE` — `API_BASE_URL`
- Types/Interfaces: `PascalCase` — `Todo`, `CreateTodoRequest`
- Hooks: `use` prefix — `useTodos`, `useCreateTodo`

### Structure Patterns

**Project Organization:**
- Tests co-located with source files — `TaskItem.test.tsx` beside `TaskItem.tsx`
- Frontend components flat in `src/components/` (only 5 components — no feature folders)
- Frontend hooks in `src/hooks/` — TanStack Query wrappers
- Frontend API layer in `src/api/` — typed fetch functions
- Backend routes in `src/routes/todos/` following Fastify autoload
- Backend plugins in `src/plugins/` for postgres, cors, env

**File Structure Patterns:**
- One component per file
- One hook per file
- One route module per resource
- Config files at project root
- Environment files: `.env` (local, gitignored), `.env.example` (committed)

### Format Patterns

**API Response Formats:**
- Success responses: direct data, no wrapper — `GET /api/todos` returns `[{id, text, completed, createdAt}]`
- Single item: direct object — `POST /api/todos` returns `{id, text, completed, createdAt}`
- Delete: `204 No Content` with empty body
- Errors: `{error: "message", code: "ERROR_CODE", statusCode: 400}`

**Data Exchange Formats:**
- Dates: ISO 8601 strings in JSON (`"2026-03-27T10:30:00.000Z"`), `TIMESTAMPTZ` in PostgreSQL
- IDs: UUID v4, generated server-side via `gen_random_uuid()`
- Booleans: `true`/`false` (never 0/1)
- Null handling: omit null fields from responses rather than sending `"field": null`

### Communication Patterns

**State Management Patterns:**
- TanStack Query owns all server state — no duplicating todo data in React state
- Query key convention: `['todos']` for list, `['todos', id]` for single item
- React `useState` only for UI-local state (input text, inline error visibility)
- Immutable cache updates in `onMutate` — always spread/copy, never mutate

### Process Patterns

**Optimistic Update Pattern (all mutations follow this):**
1. `onMutate` — cancel outgoing refetches, snapshot previous cache, apply optimistic update to cache
2. Return snapshot as context
3. API call executes
4. `onError` — revert cache to snapshot from context, pass error to InlineError
5. `onSettled` — invalidate `['todos']` query to re-sync with server truth

**Error Handling Patterns:**
- Backend: Fastify JSON Schema validation → automatic 400 with structured error
- Backend: Fastify error handler plugin → standardized error shape for all uncaught errors
- Frontend: TanStack Query `onError` → passes error to InlineError component
- No `try/catch` in React components — TanStack Query handles all API errors
- Error messages: calm, user-facing language in `error` field — "Couldn't add task", not "Internal Server Error"

**Loading State Patterns:**
- `isLoading` from TanStack Query for initial data fetch → render skeleton UI
- `isMutating` is NOT shown to user — optimistic updates make mutations invisible
- No global loading state — everything scoped per-query/mutation
- Skeleton UI: 2-3 placeholder card shapes matching TaskItem dimensions

**Logging Patterns:**
- Backend: Pino structured JSON with `request-id` on every log line
- Log levels: `error` for failures, `info` for request lifecycle, `debug` for dev only
- Frontend: `console.error` only for unexpected errors. No `console.log` in production code.

### Enforcement Guidelines

**All AI Agents MUST:**
- Follow naming conventions exactly — no mixing `camelCase` and `snake_case` within the same layer
- Use the optimistic update pattern for every mutation — no fire-and-forget API calls
- Return the standardized error format from every API endpoint — no custom error shapes
- Co-locate test files with source files — no separate `__tests__` directories
- Use TanStack Query for all server data — no raw `useEffect` + `fetch` + `useState` patterns

### Pattern Examples

**Good:**
```typescript
// Backend: snake_case DB → camelCase JSON
const result = await fastify.pg.query('SELECT id, text, completed, created_at FROM todos');
return result.rows.map(row => ({ id: row.id, text: row.text, completed: row.completed, createdAt: row.created_at }));
```

```typescript
// Frontend: optimistic update with TanStack Query
const mutation = useMutation({
  mutationFn: (id: string) => todoApi.deleteTodo(id),
  onMutate: async (id) => {
    await queryClient.cancelQueries({ queryKey: ['todos'] });
    const previous = queryClient.getQueryData<Todo[]>(['todos']);
    queryClient.setQueryData<Todo[]>(['todos'], old => old?.filter(t => t.id !== id));
    return { previous };
  },
  onError: (_err, _id, context) => { queryClient.setQueryData(['todos'], context?.previous); },
  onSettled: () => { queryClient.invalidateQueries({ queryKey: ['todos'] }); },
});
```

**Anti-Patterns:**
```typescript
// BAD: raw fetch + useState instead of TanStack Query
const [todos, setTodos] = useState([]);
useEffect(() => { fetch('/api/todos').then(r => r.json()).then(setTodos); }, []);

// BAD: mixed naming conventions
const created_at = todo.createdAt; // snake_case variable for camelCase data

// BAD: non-standard error format
return reply.code(400).send({ msg: "bad input" }); // should be {error, code, statusCode}
```

## Project Structure & Boundaries

### Complete Project Directory Structure

```
bmad-playground/
├── docker-compose.yml              # Local dev: PostgreSQL 16 + Fastify API
├── .env.example                     # Root env template (DB credentials)
├── .gitignore
├── README.md
│
├── client/                          # React SPA (Vite)
│   ├── package.json
│   ├── vite.config.ts               # Vite + React + Tailwind plugins
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── eslint.config.js
│   ├── index.html                   # SPA entry point
│   ├── .env.example                 # VITE_API_URL
│   ├── public/
│   │   └── favicon.ico
│   └── src/
│       ├── main.tsx                 # React root + QueryClientProvider
│       ├── App.tsx                  # Main app component (single screen)
│       ├── index.css                # @import "tailwindcss" + custom theme
│       ├── api/
│       │   └── todoApi.ts           # Typed fetch functions (CRUD)
│       ├── components/
│       │   ├── TaskInput.tsx         # Text input + enter-to-submit
│       │   ├── TaskInput.test.tsx
│       │   ├── TaskItem.tsx          # Single task card with checkbox + delete
│       │   ├── TaskItem.test.tsx
│       │   ├── TaskList.tsx          # List container + skeleton loading
│       │   ├── TaskList.test.tsx
│       │   ├── InlineError.tsx       # Error message + retry
│       │   ├── InlineError.test.tsx
│       │   ├── EmptyState.tsx        # No-tasks placeholder
│       │   └── EmptyState.test.tsx
│       ├── hooks/
│       │   ├── useTodos.ts           # useQuery wrapper for GET /api/todos
│       │   ├── useCreateTodo.ts      # useMutation + optimistic add
│       │   ├── useToggleTodo.ts      # useMutation + optimistic toggle
│       │   └── useDeleteTodo.ts      # useMutation + optimistic delete
│       └── types/
│           └── todo.ts               # Todo, CreateTodoRequest types
│
├── server/                          # Fastify API
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile                   # Production container (node:24-alpine)
│   ├── .dockerignore
│   ├── .env.example                 # DATABASE_URL, CORS_ORIGIN, PORT
│   └── src/
│       ├── app.ts                   # Fastify app factory (plugin registration)
│       ├── server.ts                # Listen entry point
│       ├── plugins/
│       │   ├── postgres.ts          # @fastify/postgres registration
│       │   ├── cors.ts              # @fastify/cors configuration
│       │   ├── env.ts               # @fastify/env schema + validation
│       │   └── errorHandler.ts      # Standardized error response handler
│       ├── routes/
│       │   ├── todos/
│       │   │   ├── index.ts         # Route registration (autoload entry)
│       │   │   ├── handlers.ts      # GET, POST, PATCH, DELETE handlers
│       │   │   ├── schemas.ts       # JSON Schema for request/response validation
│       │   │   └── handlers.test.ts # Route handler tests
│       │   └── health/
│       │       └── index.ts         # GET /api/health
│       └── utils/
│           └── mapTodo.ts           # snake_case DB row → camelCase JSON
│
└── db/
    └── init.sql                     # CREATE TABLE todos (run on first deploy)
```

### Architectural Boundaries

**API Boundary:**
The `server/src/routes/` directory is the only code that handles HTTP. Route handlers call `fastify.pg.query()` directly — no repository or service layer. For one table, an abstraction layer is overhead.

```
HTTP Request → Fastify Route (JSON Schema validation) → SQL Query → JSON Response
```

**Component Boundary:**
`TaskList` is the integration point. It owns TanStack Query hooks and passes data + callbacks down to presentational children.

```
App
└── TaskList (owns useTodos, useCreateTodo, useToggleTodo, useDeleteTodo)
    ├── TaskInput (receives onAdd callback)
    ├── TaskItem[] (receives todo data, onToggle, onDelete callbacks)
    │   └── InlineError (receives error state per-task)
    └── EmptyState (rendered when todos array is empty)
```

**Data Boundary:**
PostgreSQL is accessed exclusively through `@fastify/postgres` in backend route handlers. The frontend never touches the database — all data flows through the REST API. The `mapTodo.ts` utility is the single translation point between DB `snake_case` and API `camelCase`.

### Requirements to Structure Mapping

**Task Management (FR1–FR6):**
- Frontend: `TaskInput.tsx`, `TaskItem.tsx`, `TaskList.tsx` + all hooks in `hooks/`
- Backend: `routes/todos/handlers.ts` (all CRUD handlers)

**Data Persistence (FR7–FR10):**
- Backend: `plugins/postgres.ts` + `db/init.sql`
- Frontend: TanStack Query cache in `hooks/` ensures data persists across interactions

**UI States (FR11–FR14):**
- `EmptyState.tsx` (FR11), skeleton in `TaskList.tsx` (FR12), `InlineError.tsx` (FR13), optimistic updates in hooks (FR14)

**Error Handling (FR15–FR17):**
- Backend: `plugins/errorHandler.ts` + JSON Schema in `routes/todos/schemas.ts`
- Frontend: `onError` in mutation hooks → `InlineError.tsx` with retry

**Backend API (FR18–FR22):**
- `routes/todos/handlers.ts` (FR18–FR21), `routes/todos/schemas.ts` (FR22), `routes/health/index.ts`

### Integration Points

**Internal Communication:**
- Frontend → Backend: HTTP fetch via `api/todoApi.ts` → REST endpoints
- Backend → Database: SQL via `fastify.pg.query()` with parameterized queries

**External Integrations:**
- None in MVP. No third-party services.

**Data Flow:**
```
User Action → React Component → TanStack Query Hook → todoApi.ts (fetch)
    → Fastify Route → JSON Schema Validation → SQL Query → PostgreSQL
    → Response → mapTodo.ts → JSON → TanStack Query Cache → React Re-render
```

### Development Workflow Integration

**Local Development:**
1. `docker compose up -d` — starts PostgreSQL + runs `init.sql`
2. `cd server && npm run dev` — Fastify with watch mode + pino-pretty
3. `cd client && npm run dev` — Vite dev server with HMR
4. Frontend proxies API calls to `localhost:3000` (or configured port)

**Build Process:**
- Frontend: `vite build` → `client/dist/` (static HTML/JS/CSS)
- Backend: `tsc` → `server/dist/` (compiled JS)

**Deployment (Railway):**
- Backend: Docker build from `server/Dockerfile`, connects to Railway PostgreSQL
- Frontend: Static site deploy from `client/dist/`
- Database: Railway-managed PostgreSQL instance, `init.sql` run via Railway's provisioning or manual first-run

## Architecture Validation Results

### Coherence Validation

**Decision Compatibility:**
All technology choices are compatible:
- Vite 8.0 + React 19.2 + TypeScript 5.9 + Tailwind CSS v4 (via `@tailwindcss/vite`) — no conflicts
- Fastify 5.8 + TypeScript + `@fastify/postgres` 6.0 + `node-postgres` — native Fastify ecosystem
- TanStack Query + React 19 — fully supported
- Docker + Railway deployment — standard approach, no compatibility issues
- PostgreSQL 16 matches both local Docker and Railway-managed instances

No contradictory decisions found.

**Pattern Consistency:**
- Naming flows cleanly across layers: `snake_case` (DB) → `mapTodo.ts` → `camelCase` (API/JSON) → `PascalCase` (React components)
- Optimistic update pattern is identical for all three mutations (create, toggle, delete) — no special cases
- Error format is standardized end-to-end: Fastify error handler → JSON shape → TanStack Query `onError` → InlineError component
- Test co-location applied uniformly in both `client/` and `server/`

**Structure Alignment:**
- `client/` and `server/` separation enables independent deployment on Railway
- Fastify autoload convention matches `routes/todos/index.ts` structure
- Component tree in `src/components/` maps 1:1 to UX specification's 5 components
- Hooks in `src/hooks/` map 1:1 to API endpoints (one hook per mutation)

### Requirements Coverage Validation

**Functional Requirements Coverage (22/22):**

| FR | Requirement | Architectural Support |
|----|-------------|----------------------|
| FR1 | Create todo | `TaskInput.tsx` → `useCreateTodo.ts` → `POST /api/todos` |
| FR2 | View all todos | `TaskList.tsx` → `useTodos.ts` → `GET /api/todos` |
| FR3 | Mark complete | `TaskItem.tsx` → `useToggleTodo.ts` → `PATCH /api/todos/:id` |
| FR4 | Mark active again | `TaskItem.tsx` → `useToggleTodo.ts` → `PATCH /api/todos/:id` |
| FR5 | Delete todo | `TaskItem.tsx` → `useDeleteTodo.ts` → `DELETE /api/todos/:id` |
| FR6 | Visual distinction | `TaskItem.tsx` Tailwind classes (opacity + strikethrough) |
| FR7 | Persist across sessions | PostgreSQL via `@fastify/postgres` |
| FR8 | Display on load | `useTodos.ts` → `GET /api/todos` on mount |
| FR9 | Maintain state | `completed` BOOLEAN column in `todos` table |
| FR10 | Store fields | DB schema: `text`, `completed`, `created_at` |
| FR11 | Empty state | `EmptyState.tsx` |
| FR12 | Loading state | Skeleton UI in `TaskList.tsx` |
| FR13 | Error state | `InlineError.tsx` |
| FR14 | Immediate feedback | Optimistic updates in all mutation hooks |
| FR15 | Graceful network failure | `onError` + cache revert in TanStack Query |
| FR16 | Clear error messages | InlineError calm language pattern |
| FR17 | Retry failed ops | InlineError retry link → re-invoke mutation |
| FR18 | API create | `POST /api/todos` handler + JSON Schema |
| FR19 | API retrieve | `GET /api/todos` handler |
| FR20 | API update | `PATCH /api/todos/:id` handler + JSON Schema |
| FR21 | API delete | `DELETE /api/todos/:id` handler |
| FR22 | API validation | `routes/todos/schemas.ts` JSON Schema definitions |

**Non-Functional Requirements Coverage:**

| NFR | Target | Architectural Support |
|-----|--------|----------------------|
| Sub-100ms UI response | Optimistic updates — UI changes before API responds |
| <50ms API response | Fastify (low overhead) + direct SQL (no ORM layer) |
| <1s page load | Vite minimal bundle, system fonts, no heavy deps |
| No layout shift | Predictable component sizing, skeleton matches TaskItem |
| Input sanitization | JSON Schema validation + parameterized SQL (`$1`) |
| CORS restriction | `@fastify/cors` locked to frontend origin |
| Zero data loss | PostgreSQL transactions, persistent storage |
| Graceful recovery | TanStack Query error/retry + InlineError pattern |

### Implementation Readiness Validation

**Decision Completeness:**
- All critical technology choices documented with specific versions
- Implementation patterns include concrete code examples (good and anti-pattern)
- Consistency rules are enforceable — clear "MUST" statements for AI agents
- Every pattern has at least one example

**Structure Completeness:**
- Every file and directory is specified in the project tree
- No placeholder or generic directories — all files have a stated purpose
- Integration points are explicit (component tree, data flow diagram)
- Boundaries are defined at API, component, and data layers

**Pattern Completeness:**
- Naming conventions cover all layers (DB, API, frontend, files)
- The optimistic update pattern is fully specified (5-step sequence)
- Error handling is defined end-to-end (backend → frontend → user)
- Logging patterns prevent inconsistency (Pino backend, console.error frontend)

### Gap Analysis Results

**Critical Gaps:** None found.

**Important Gaps (acceptable for MVP):**
- E2E testing framework not selected — deferred intentionally. Vitest handles unit/integration. E2E (Playwright or Cypress) can be chosen when Phase 2 begins.
- No API versioning strategy — unnecessary for a personal single-user tool with no external consumers.

**Nice-to-Have Gaps (post-MVP):**
- No Swagger/OpenAPI documentation — five endpoints are self-documenting
- No structured database seed data — `init.sql` creates the table; test data added manually
- No health check detail beyond `/api/health` — Railway's basic check is sufficient

### Architecture Completeness Checklist

**Requirements Analysis**

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed (low complexity, single entity)
- [x] Technical constraints identified (no auth, no offline, no real-time)
- [x] Cross-cutting concerns mapped (optimistic updates, error handling, validation, responsive, transitions)

**Architectural Decisions**

- [x] Critical decisions documented with versions
- [x] Technology stack fully specified (React 19.2, Fastify 5.8, PostgreSQL 16, TanStack Query, Tailwind v4)
- [x] Integration patterns defined (REST API, fetch, parameterized SQL)
- [x] Performance considerations addressed (optimistic updates, minimal bundle, direct SQL)

**Implementation Patterns**

- [x] Naming conventions established (DB, API, code, files)
- [x] Structure patterns defined (co-located tests, flat components, hooks per mutation)
- [x] Communication patterns specified (TanStack Query cache, props-down callbacks-up)
- [x] Process patterns documented (optimistic update sequence, error handling layers, loading states)

**Project Structure**

- [x] Complete directory structure defined
- [x] Component boundaries established (TaskList as integration point)
- [x] Integration points mapped (data flow diagram)
- [x] Requirements to structure mapping complete (all 22 FRs mapped)

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High — low-complexity project with well-understood technology choices, complete requirements coverage, and consistent patterns.

**Key Strengths:**
- Every FR and NFR maps directly to specific files and patterns
- Optimistic update pattern is fully specified with code examples
- Technology choices are minimal and well-matched to project scope
- No over-engineering — architecture complexity matches project complexity

**Areas for Future Enhancement (Phase 2+):**
- E2E testing framework selection (Playwright recommended)
- CI/CD pipeline (GitHub Actions)
- API documentation (Swagger/OpenAPI)
- Real-time sync (WebSocket/SSE)
- Database migration tooling (node-pg-migrate)

### Implementation Handoff

**AI Agent Guidelines:**

- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions
- When in doubt, choose the simpler approach — this project values simplicity over sophistication

**First Implementation Priority:**
1. Initialize project: `npm create vite@latest client -- --template react-ts` and `fastify generate server --lang=ts`
2. Set up Docker Compose with PostgreSQL 16 + `db/init.sql`
3. Configure Fastify plugins (postgres, cors, env, errorHandler)
4. Build API routes with JSON Schema validation
5. Add Tailwind CSS v4, TanStack Query, and build frontend components per UX spec
