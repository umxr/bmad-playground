# Story 1.2: Create & Retrieve Todos API

Status: done

## Story

As a user,
I want the backend to support creating and retrieving todos,
So that my tasks are stored reliably and available whenever I need them.

## Acceptance Criteria

1. **Create Todo - Success:** POST `/api/todos` with `{ "text": "Buy groceries" }` returns `201` with `{ id, text, completed, createdAt }` in camelCase JSON. Todo is persisted with server-generated UUID, `completed: false`, and `created_at` timestamp.

2. **Create Todo - Empty Body:** POST `/api/todos` with empty body or `{ "text": "" }` returns `400` with `{ error: "...", code: "VALIDATION_ERROR", statusCode: 400 }`.

3. **Create Todo - Whitespace Only:** POST `/api/todos` with `{ "text": "   " }` returns `400` with validation error.

4. **Retrieve Todos - With Data:** GET `/api/todos` returns `200` with array of all todos in camelCase JSON. Each todo includes `id`, `text`, `completed`, `createdAt`. The `created_at` DB column maps to `createdAt` via `mapTodo.ts`.

5. **Retrieve Todos - Empty Database:** GET `/api/todos` returns `200` with `[]`.

6. **Schema Validation:** Route definitions use JSON Schema in `routes/todos/schemas.ts`. POST requires `text` as non-empty string. Response schemas defined for both endpoints. All SQL uses parameterized placeholders (`$1`).

## Tasks / Subtasks

- [x] Task 1: Create `mapTodo.ts` utility (AC: 4, 6)
  - [x] 1.1 Write unit test for mapTodo — converts `{ id, text, completed, created_at }` to `{ id, text, completed, createdAt }`
  - [x] 1.2 Implement `server/src/utils/mapTodo.ts` — single function, single translation point
- [x] Task 2: Create JSON Schema definitions (AC: 6)
  - [x] 2.1 Create `server/src/routes/todos/schemas.ts` with POST request body schema (requires `text` as non-empty string)
  - [x] 2.2 Add response schemas for POST (single todo object) and GET (array of todos)
- [x] Task 3: Implement GET `/api/todos` endpoint (AC: 4, 5)
  - [x] 3.1 Write failing test: GET returns 200 with array of todos when data exists
  - [x] 3.2 Write failing test: GET returns 200 with `[]` when no todos exist
  - [x] 3.3 Implement GET handler in `server/src/routes/todos/handlers.ts`
  - [x] 3.4 Register GET route in `server/src/routes/todos/index.ts` with response schema
  - [x] 3.5 Verify tests pass
- [x] Task 4: Implement POST `/api/todos` endpoint (AC: 1, 2, 3)
  - [x] 4.1 Write failing test: POST with valid text returns 201 with created todo
  - [x] 4.2 Write failing test: POST with empty body returns 400 validation error
  - [x] 4.3 Write failing test: POST with whitespace-only text returns 400 validation error
  - [x] 4.4 Implement POST handler in `server/src/routes/todos/handlers.ts` — trim text, validate non-empty, INSERT with parameterized query, return mapped todo
  - [x] 4.5 Register POST route in `server/src/routes/todos/index.ts` with request/response schemas
  - [x] 4.6 Verify all tests pass
- [x] Task 5: Full regression and end-to-end verification (AC: 1-6)
  - [x] 5.1 Run all server tests (new + existing) — zero failures
  - [x] 5.2 Run client tests — no regressions
  - [x] 5.3 Verify health endpoint still works
  - [x] 5.4 Verify all 6 acceptance criteria satisfied

## Dev Notes

### Architecture Compliance

**File structure — must match exactly:**
```
server/src/
├── utils/
│   └── mapTodo.ts               # snake_case DB → camelCase JSON (NEW)
└── routes/
    └── todos/
        ├── index.ts             # Route registration (autoload entry) (NEW)
        ├── handlers.ts          # GET, POST handlers (NEW)
        ├── schemas.ts           # JSON Schema definitions (NEW)
        └── handlers.test.ts     # Route handler tests (NEW)
```

**Autoload behavior:** Fastify `@fastify/autoload` in `app.ts` loads routes with prefix `/api`. The `todos/` directory adds `/todos`. So route paths in `index.ts` should be `/` (for collection) — final URL is `/api/todos`.

**Database access pattern:** Direct SQL via `fastify.pg.query()` — NO repository layer, NO ORM. All queries use parameterized placeholders (`$1`, `$2`).

**Error response format — standardized across all endpoints:**
```json
{ "error": "Human-readable message", "code": "VALIDATION_ERROR", "statusCode": 400 }
```
The error handler plugin at `server/src/plugins/errorHandler.ts` already handles this. For validation errors, Fastify's built-in JSON Schema validation auto-returns 400.

### Technical Requirements

**mapTodo.ts implementation:**
```typescript
// Input: DB row { id: string, text: string, completed: boolean, created_at: Date }
// Output: API shape { id: string, text: string, completed: boolean, createdAt: string }
// created_at (TIMESTAMPTZ) → createdAt (ISO 8601 string)
```

**POST /api/todos handler logic:**
1. Extract `text` from request body (Fastify JSON Schema validates non-empty string)
2. Trim whitespace from `text`
3. If trimmed text is empty → return 400 with `{ error: "Text is required", code: "VALIDATION_ERROR", statusCode: 400 }`
   - NOTE: Fastify JSON Schema catches truly empty strings, but whitespace-only requires custom check
4. `INSERT INTO todos (text) VALUES ($1) RETURNING id, text, completed, created_at`
5. Map result through `mapTodo()` and return with status 201

**GET /api/todos handler logic:**
1. `SELECT id, text, completed, created_at FROM todos ORDER BY created_at DESC`
2. Map each row through `mapTodo()`
3. Return array with status 200

**JSON Schema for POST body:**
```typescript
const createTodoBody = {
  type: 'object',
  required: ['text'],
  properties: {
    text: { type: 'string', minLength: 1 }
  }
}
```

**Response shape (single todo):**
```typescript
const todoResponse = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    text: { type: 'string' },
    completed: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' }
  }
}
```

### Testing Strategy

**Backend test framework:** Node.js built-in test runner (NOT Vitest — that's client only).

**Test file location:** Co-locate at `server/src/routes/todos/handlers.test.ts` per architecture spec. The existing test script in `package.json` searches `"test/**/*.ts"` — update the test script glob to also find `src/**/*.test.ts` files.

**Test approach:** Use Fastify's `inject()` method for HTTP-level integration tests without starting a real server. Build the app via `app.ts` factory, then `fastify.inject({ method, url, payload })`.

**Test setup pattern (from existing test/helper.ts):**
```typescript
import Fastify from 'fastify'
import app from '../../app'
// Build app, ready it, then inject requests
```

**Required test cases:**
- GET /api/todos — returns empty array when no todos
- GET /api/todos — returns all todos with correct camelCase shape
- POST /api/todos — creates todo and returns 201 with correct shape
- POST /api/todos — returns 400 for empty body
- POST /api/todos — returns 400 for `{ "text": "" }`
- POST /api/todos — returns 400 for `{ "text": "   " }` (whitespace only)
- POST /api/todos — verify UUID is server-generated, completed defaults to false
- POST /api/todos — verify created todo appears in subsequent GET

**Database for tests:** Tests need a running PostgreSQL instance. Use the same Docker Compose database (port 5433). Set `DATABASE_URL` env var in test setup. Consider using a transaction rollback pattern or truncating the todos table between tests.

### Previous Story Intelligence (Story 1-1)

**Established patterns to follow:**
- Plugin load order: `00-env.ts` → `01-postgres.ts` → `02-cors.ts` → `errorHandler.ts`
- Route prefix `/api` set in `app.ts` autoload config — routes register at `/` relative to their directory
- `fastify.config.DATABASE_URL` available after env plugin loads
- TypeScript augmentation for `fastify.config` in `server/src/types.d.ts`
- Error handler returns generic message for 5xx, actual message for 4xx

**Known issues from 1-1 code review (deferred to this story):**
- Health endpoint returns 500 instead of 503 when DB unreachable — consider fixing if touching health route
- Todos table allows empty/whitespace text at DB level — API validation handles this, DB constraint is optional

**Existing dependencies already installed:**
- `@fastify/postgres` ^6.0.2, `pg` ^8.20.0, `@fastify/cors` ^11.2.0, `@fastify/env` ^6.0.0
- `@fastify/autoload` ^6.0.0, `@fastify/sensible` ^6.0.0, `fastify-plugin` ^5.0.0
- `fastify` ^5.0.0 (resolves to 5.8.4)
- Dev: `typescript` ~5.9.2, `c8` ^11.0.0, `ts-node` ^10.4.0, `concurrently` ^9.0.0

**No new dependencies needed for this story.** All required packages are already installed.

**Port configuration:** PostgreSQL runs on host port 5433 (not 5432 — changed in 1-1 due to conflict). `DATABASE_URL=postgres://postgres:postgres@localhost:5433/bmad_playground`

**Server start command:** `npm run dev` in `server/` directory (uses concurrently for tsc -w + fastify start -w)

### Gotchas & Anti-Patterns

- **DO NOT** install additional validation libraries (Zod, TypeBox, Joi) — use Fastify built-in JSON Schema
- **DO NOT** create a service/repository layer — direct SQL in handlers
- **DO NOT** use string interpolation for SQL queries — always parameterized (`$1`)
- **DO NOT** return `snake_case` fields in API responses — all responses must be camelCase
- **DO NOT** use Vitest for server tests — server uses Node.js built-in test runner
- **DO NOT** create new plugins — use existing error handler and postgres plugins
- **DO NOT** add `axios` or `node-fetch` — not needed for server implementation
- Whitespace-only validation requires custom check AFTER Fastify schema validation (schema catches empty string, not whitespace)
- Route path in `index.ts` should be `/` not `/todos` — autoload adds directory name as prefix

### Project Structure Notes

- `server/src/utils/` directory does not exist yet — create it for `mapTodo.ts`
- `server/src/routes/todos/` directory does not exist yet — create it with `index.ts`, `handlers.ts`, `schemas.ts`
- Existing `server/src/routes/health/index.ts` remains unchanged
- No client-side changes in this story

### References

- [Source: _bmad-output/planning-artifacts/architecture.md — Project Structure & Boundaries]
- [Source: _bmad-output/planning-artifacts/architecture.md — Implementation Patterns & Consistency Rules]
- [Source: _bmad-output/planning-artifacts/architecture.md — Core Architectural Decisions]
- [Source: _bmad-output/planning-artifacts/epics.md — Epic 1, Story 1.2 Acceptance Criteria]
- [Source: _bmad-output/planning-artifacts/prd.md — FR1, FR2, FR7, FR8, FR10, FR18, FR19, FR22]
- [Source: _bmad-output/planning-artifacts/prd.md — NFR5 (API <50ms), NFR6 (input validation), NFR11 (DB transactions)]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md — API-Facing UX Contracts]
- [Source: _bmad-output/implementation-artifacts/1-1-project-scaffolding-local-development-environment.md — Dev Notes, File List, Code Patterns]

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6 (1M context)

### Debug Log References
- Fixed ts-node type augmentation issue: added `"ts-node": { "files": true }` to tsconfig.json so `types.d.ts` module augmentation is picked up at runtime
- Fixed Fastify encapsulation: tests must wrap app with `fp()` to expose `pg` decorator at root scope

### Completion Notes List
- Implemented mapTodo utility for snake_case DB → camelCase API translation (3 unit tests)
- Created JSON Schema definitions for POST body validation (text required, minLength: 1) and response shapes
- Implemented GET /api/todos: returns all todos ordered by created_at DESC, mapped to camelCase
- Implemented POST /api/todos: validates text, trims whitespace, inserts with parameterized query, returns 201
- Whitespace-only text handled with custom check after Fastify schema validation
- Updated test script glob to include `src/**/*.test.ts` files
- All 12 tests pass (3 unit + 8 integration + 1 existing helper), 99% statement coverage
- Client tests pass with no regressions
- Health endpoint verified working

### File List
- server/src/utils/mapTodo.ts (NEW) — snake_case → camelCase mapping utility
- server/src/utils/mapTodo.test.ts (NEW) — unit tests for mapTodo
- server/src/routes/todos/schemas.ts (NEW) — JSON Schema definitions for POST/GET
- server/src/routes/todos/handlers.ts (NEW) — GET and POST handler functions
- server/src/routes/todos/index.ts (NEW) — Route registration with schemas
- server/src/routes/todos/handlers.test.ts (NEW) — Integration tests for GET/POST endpoints
- server/package.json (MODIFIED) — Updated test script glob to include src/**/*.test.ts
- server/tsconfig.json (MODIFIED) — Added ts-node files: true for type augmentation support

### Review Findings
- [x] [Review][Decision→Patch] Error format inconsistency: mapped schema validation errors to `code: "VALIDATION_ERROR"` in errorHandler.ts. Updated test assertions for empty body/empty string to verify `code` field. [errorHandler.ts, handlers.test.ts]
- [x] [Review][Patch] No maxLength on text schema — added `maxLength: 500` to match DB VARCHAR(500) constraint. [schemas.ts:16]
- [x] [Review][Patch] todoResponseSchema lacks `required` field — added `required: ['id', 'text', 'completed', 'createdAt']`. [schemas.ts:1-9]
- [x] [Review][Patch] Tests don't assert ordering of GET results — added createdAt DESC ordering assertion to GET-with-data test. [handlers.test.ts:42-63]
- [x] [Review][Defer] `as any` type cast on request in route registration [index.ts:20] — deferred, code quality concern not causing bugs
- [x] [Review][Defer] No pagination on getTodos — unbounded SELECT returns all rows [handlers.ts:5-8] — deferred, out of scope for story 1-2
- [x] [Review][Defer] Tests mutate process.env without restoring original values [handlers.test.ts:12-14] — deferred, minor test hygiene

### Change Log
- 2026-03-31: Implemented Create & Retrieve Todos API (Story 1.2) — GET/POST /api/todos with full test coverage
- 2026-03-31: Code review completed — 1 decision-needed, 3 patches, 3 deferred, 6 dismissed
