# Story 2.1: Toggle Completion & Delete Todos API

Status: done

## Story

As a user,
I want the backend to support updating and deleting todos,
so that I can mark tasks as done or remove them and have those changes persist.

## Acceptance Criteria (BDD)

### AC1: Toggle Completion to True

- **Given** a todo exists in the database with `completed: false`
- **When** a PATCH request is sent to `/api/todos/:id` with body `{ "completed": true }`
- **Then** the todo's `completed` field is updated to `true` in the database
- **And** the response is `200` with the updated todo in camelCase JSON: `{ id, text, completed, createdAt }`

### AC2: Toggle Completion to False

- **Given** a todo exists in the database with `completed: true`
- **When** a PATCH request is sent to `/api/todos/:id` with body `{ "completed": false }`
- **Then** the todo's `completed` field is updated to `false` in the database
- **And** the response is `200` with the updated todo in camelCase JSON

### AC3: PATCH with Invalid UUID

- **Given** a PATCH request is sent to `/api/todos/:id` with an invalid UUID (e.g., `"not-a-uuid"`)
- **When** the server processes the request
- **Then** the response is `400` with the standardized error format: `{ error, code, statusCode }`

### AC4: PATCH Non-Existent Todo

- **Given** a PATCH request is sent to `/api/todos/:id` for a non-existent but valid UUID
- **When** the server processes the request
- **Then** the response is `404` with the standardized error format

### AC5: Delete Todo

- **Given** a todo exists in the database
- **When** a DELETE request is sent to `/api/todos/:id`
- **Then** the todo is removed from the database
- **And** the response is `204` with no body

### AC6: Delete Non-Existent Todo

- **Given** a DELETE request is sent for a non-existent todo ID (valid UUID)
- **When** the server processes the request
- **Then** the response is `404` with the standardized error format

### AC7: Schema Validation

- **Given** route definitions exist for PATCH and DELETE `/api/todos/:id`
- **When** the JSON Schema definitions are reviewed in `routes/todos/schemas.ts`
- **Then** PATCH body validation requires `completed` as a boolean
- **And** the `:id` parameter is validated as a UUID format
- **And** all SQL queries use parameterized placeholders (`$1`, `$2`)

## Tasks / Subtasks

- [x] Task 1: Add JSON Schema definitions (AC: #7)
  - [x] Add `updateTodoBodySchema` to `server/src/routes/todos/schemas.ts` (requires `completed` boolean)
  - [x] Add `todoParamsSchema` to `server/src/routes/todos/schemas.ts` (requires `id` as UUID format)
  - [x] Add `deleteTodoResponseSchema` (204 empty response) if needed for route schema
- [x] Task 2: Implement PATCH handler (AC: #1, #2, #3, #4)
  - [x] Add `updateTodo` function to `server/src/routes/todos/handlers.ts`
  - [x] Validate UUID format (400 if invalid) -- JSON Schema handles this via params schema
  - [x] Execute parameterized UPDATE query: `UPDATE todos SET completed = $1 WHERE id = $2 RETURNING ...`
  - [x] Return 404 if no rows updated (todo not found)
  - [x] Map result through `mapTodo()` and return 200
- [x] Task 3: Implement DELETE handler (AC: #5, #6)
  - [x] Add `deleteTodo` function to `server/src/routes/todos/handlers.ts`
  - [x] Execute parameterized DELETE query: `DELETE FROM todos WHERE id = $1`
  - [x] Return 404 if no rows deleted (todo not found)
  - [x] Return 204 with empty body on success
- [x] Task 4: Register routes (AC: #7)
  - [x] Add PATCH `/todos/:id` route in `server/src/routes/todos/index.ts`
  - [x] Add DELETE `/todos/:id` route in `server/src/routes/todos/index.ts`
  - [x] Attach params, body, and response schemas to route definitions
- [x] Task 5: Add API functions to client todoApi.ts (AC: #1, #2, #5)
  - [x] Add `updateTodo(id: string, completed: boolean): Promise<Todo>` to `client/src/api/todoApi.ts`
  - [x] Add `deleteTodo(id: string): Promise<void>` to `client/src/api/todoApi.ts`
- [x] Task 6: Implement client hooks (AC: #1, #2, #5)
  - [x] Create `client/src/hooks/useToggleTodo.ts` -- useMutation with optimistic toggle
  - [x] Create `client/src/hooks/useDeleteTodo.ts` -- useMutation with optimistic delete
- [x] Task 7: Write backend tests (AC: #1-#7)
  - [x] Add PATCH tests to `server/src/routes/todos/handlers.test.ts`
  - [x] Add DELETE tests to `server/src/routes/todos/handlers.test.ts`
- [x] Task 8: Run all tests and verify
  - [x] Ensure all existing tests still pass (no regressions)
  - [x] Ensure new tests pass

### Review Findings

- [x] [Review][Patch] `rowCount` typed `number|null` but guard only checks `=== 0` in deleteTodo [server/src/routes/todos/handlers.ts:61] -- fixed: changed to `!rowCount`
- [x] [Review][Defer] Schemas lack `additionalProperties: false` [server/src/routes/todos/schemas.ts] -- deferred, pre-existing convention
- [x] [Review][Defer] Optimistic rollback stores `undefined` on cache miss [client/src/hooks/useDeleteTodo.ts, useToggleTodo.ts] -- deferred, pre-existing pattern from useCreateTodo
- [x] [Review][Defer] Route schemas don't declare 404 response shape [server/src/routes/todos/index.ts] -- deferred, pre-existing pattern
- [x] [Review][Defer] Client error handling discards server error details [client/src/api/todoApi.ts] -- deferred, pre-existing pattern
- [x] [Review][Defer] Inconsistent `request as any` vs typed request [server/src/routes/todos/index.ts] -- deferred, pre-existing tech debt (new code is improved)

## Dev Notes

### Scope Boundaries -- CRITICAL

**IN SCOPE for Story 2.1:**
- PATCH `/api/todos/:id` endpoint (toggle completion)
- DELETE `/api/todos/:id` endpoint
- JSON Schema definitions for new endpoints
- UUID parameter validation
- 404 handling for non-existent todos
- Client-side `todoApi.ts` functions for update and delete
- Client-side TanStack Query hooks: `useToggleTodo`, `useDeleteTodo`
- Backend tests for new endpoints

**OUT OF SCOPE -- DO NOT IMPLEMENT:**
- UI changes to TaskItem (checkbox, delete button) -- Story 2.2
- Visual transitions or CSS changes -- Story 2.2
- InlineError display or visible error handling -- Epic 3
- Any frontend component modifications -- Story 2.2
- Soft delete or undo functionality -- not in MVP
- Bulk operations (complete all, delete all)

### Existing Codebase State

**Backend (from Stories 1.1 + 1.2) -- fully operational:**

`server/src/routes/todos/handlers.ts` currently exports:
- `getTodos(fastify)` -- SELECT all, ORDER BY created_at DESC, maps through `mapTodo()`
- `createTodo(fastify, request, reply)` -- trims text, INSERT with parameterized $1, returns 201

`server/src/routes/todos/schemas.ts` currently exports:
- `todoResponseSchema` -- `{ id: UUID, text: string, completed: boolean, createdAt: date-time }`
- `createTodoBodySchema` -- `{ text: string, minLength: 1, maxLength: 500 }`
- `getTodosResponseSchema` -- array of todoResponseSchema

`server/src/routes/todos/index.ts` currently registers:
- `GET /api/todos` with response schema
- `POST /api/todos` with body + response schemas

`server/src/utils/mapTodo.ts` -- converts `{ created_at: Date }` to `{ createdAt: string (ISO) }`

`server/src/plugins/errorHandler.ts` -- standardizes all errors to `{ error, code, statusCode }`:
- Validation errors get code `VALIDATION_ERROR`
- 5xx errors hide internal details (returns "Internal Server Error")
- Logs all errors via `fastify.log.error(error)`

**Client (from Story 1.3) -- hooks and API ready for extension:**

`client/src/api/todoApi.ts` currently exports:
- `getTodos(): Promise<Todo[]>` -- GET /api/todos
- `createTodo(text: string): Promise<Todo>` -- POST /api/todos

`client/src/hooks/` currently has:
- `useTodos.ts` -- useQuery wrapper with queryKey `['todos']`
- `useCreateTodo.ts` -- useMutation with full optimistic update pattern

`client/src/types/todo.ts`:
- `Todo { id: string, text: string, completed: boolean, createdAt: string }`
- `CreateTodoRequest { text: string }`

**Dependencies already installed (no new installs needed):**
- Server: `@fastify/postgres`, `@fastify/cors`, `@fastify/env`, `@fastify/sensible`
- Client: `@tanstack/react-query` ^5.95.2

### Architecture Compliance

#### Handler Pattern -- Follow Existing Exactly

New handlers MUST follow the same signature and pattern as existing ones:

```typescript
// Pattern from existing createTodo:
export async function updateTodo(
  fastify: FastifyInstance,
  request: FastifyRequest<{ Params: { id: string }; Body: { completed: boolean } }>,
  reply: FastifyReply,
) {
  // 1. SQL query with parameterized placeholders ($1, $2)
  const { rows } = await fastify.pg.query(
    'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, text, completed, created_at',
    [request.body.completed, request.params.id],
  )
  // 2. Check if row exists
  if (rows.length === 0) {
    return reply.code(404).send({ error: 'Todo not found', code: 'NOT_FOUND', statusCode: 404 })
  }
  // 3. Map through mapTodo and return
  return reply.code(200).send(mapTodo(rows[0]))
}
```

#### JSON Schema -- Add to Existing schemas.ts

Add new schemas alongside existing ones. Follow the exact same style:

```typescript
// UUID params validation -- reusable for PATCH and DELETE
export const todoParamsSchema = {
  type: 'object' as const,
  required: ['id'],
  properties: {
    id: { type: 'string' as const, format: 'uuid' },
  },
}

// PATCH body -- requires completed boolean
export const updateTodoBodySchema = {
  type: 'object' as const,
  required: ['completed'],
  properties: {
    completed: { type: 'boolean' as const },
  },
}
```

#### Route Registration -- Follow Existing Pattern

```typescript
// In index.ts, add alongside existing GET and POST:
fastify.patch<{ Params: { id: string }; Body: { completed: boolean } }>(
  '/todos/:id',
  { schema: { params: todoParamsSchema, body: updateTodoBodySchema, response: { 200: todoResponseSchema } } },
  async (request, reply) => updateTodo(fastify, request, reply),
)

fastify.delete<{ Params: { id: string } }>(
  '/todos/:id',
  { schema: { params: todoParamsSchema, response: { 204: { type: 'null' } } } },
  async (request, reply) => deleteTodo(fastify, request, reply),
)
```

#### UUID Validation Approach

Fastify JSON Schema with `format: 'uuid'` on the params schema handles UUID validation automatically. Invalid UUIDs will trigger a 400 VALIDATION_ERROR through the existing error handler plugin. No manual UUID regex needed in handler code.

#### Delete Response: 204 No Content

```typescript
export async function deleteTodo(
  fastify: FastifyInstance,
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { rowCount } = await fastify.pg.query(
    'DELETE FROM todos WHERE id = $1',
    [request.params.id],
  )
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Todo not found', code: 'NOT_FOUND', statusCode: 404 })
  }
  return reply.code(204).send()
}
```

#### Error Response Format -- Standardized

All error responses MUST use the established format:
```json
{ "error": "Human-readable message", "code": "ERROR_CODE", "statusCode": 400 }
```

Error codes to use:
- `VALIDATION_ERROR` -- Fastify auto-generates for JSON Schema failures (400)
- `NOT_FOUND` -- manual in handler when row doesn't exist (404)

#### mapTodo Reuse

The existing `mapTodo()` utility handles `created_at → createdAt` conversion. Use it for the PATCH response (which returns the full updated todo). DELETE returns 204 with no body, so no mapping needed.

### Client-Side API Functions

Add to `client/src/api/todoApi.ts` following existing patterns:

```typescript
export async function updateTodo(id: string, completed: boolean): Promise<Todo> {
  const res = await fetch(`${API_URL}/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  })
  if (!res.ok) throw new Error('Failed to update todo')
  return res.json()
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/todos/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete todo')
}
```

### Client-Side Hooks

#### useToggleTodo -- Optimistic Toggle Pattern

Follow the exact same pattern as `useCreateTodo`:

```typescript
export function useToggleTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      todoApi.updateTodo(id, completed),
    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })
      const previous = queryClient.getQueryData<Todo[]>(['todos'])
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.map((t) => (t.id === id ? { ...t, completed } : t)),
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['todos'], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })
}
```

#### useDeleteTodo -- Optimistic Delete Pattern

```typescript
export function useDeleteTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => todoApi.deleteTodo(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })
      const previous = queryClient.getQueryData<Todo[]>(['todos'])
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.filter((t) => t.id !== id),
      )
      return { previous }
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['todos'], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })
}
```

**CRITICAL TanStack Query v5 notes (from Story 1.3 learnings):**
- Use `isPending` not `isLoading` for initial load state
- `useQuery` callbacks (`onSuccess`, `onError`, `onSettled`) are REMOVED in v5 -- only `useMutation` has them
- All queryClient methods use object args: `cancelQueries({ queryKey: [...] })`
- Guard `context?.previous` in `onError` to prevent cache wipe on undefined context

### Testing Requirements

**Backend tests -- add to existing `server/src/routes/todos/handlers.test.ts`:**

Follow the existing test pattern (buildApp factory, real postgres, cleanup before tests).

PATCH endpoint tests:
- Toggle `completed: false → true` returns 200 with updated todo
- Toggle `completed: true → false` returns 200 with updated todo
- PATCH with invalid UUID returns 400 VALIDATION_ERROR
- PATCH with valid UUID but non-existent todo returns 404
- PATCH without `completed` field returns 400 VALIDATION_ERROR
- PATCH with non-boolean `completed` (e.g., string) returns 400 VALIDATION_ERROR
- Response includes all fields: `id`, `text`, `completed`, `createdAt`

DELETE endpoint tests:
- Delete existing todo returns 204 with no body
- Delete non-existent todo (valid UUID) returns 404
- Delete with invalid UUID returns 400 VALIDATION_ERROR
- Verify todo is actually removed from database after delete (GET should not include it)

**Client tests (optional for this story -- hooks will be integration-tested in Story 2.2):**
- todoApi.ts functions can be unit tested with mocked fetch if desired
- Hook tests are optional since Story 2.2 will test them through components

### Project Structure Notes

**Files to create:**
```
client/src/hooks/
  useToggleTodo.ts     # NEW: useMutation with optimistic toggle
  useDeleteTodo.ts     # NEW: useMutation with optimistic delete
```

**Files to modify:**
```
server/src/routes/todos/schemas.ts      # ADD: todoParamsSchema, updateTodoBodySchema
server/src/routes/todos/handlers.ts     # ADD: updateTodo, deleteTodo functions
server/src/routes/todos/index.ts        # ADD: PATCH and DELETE route registrations
server/src/routes/todos/handlers.test.ts # ADD: PATCH and DELETE tests
client/src/api/todoApi.ts               # ADD: updateTodo, deleteTodo functions
```

**Files NOT to modify:**
- Any component files (TaskItem, TaskList, etc.) -- that's Story 2.2
- App.tsx -- no changes needed for API-only story
- mapTodo.ts -- already handles the conversion we need
- errorHandler.ts -- already handles standardized errors
- db/init.sql -- schema already supports completed updates

### Previous Story Learnings

**From Story 1.1:**
- Plugin/config ordering matters for initialization (numbered prefixes: 00-, 01-, 02-)
- Port 5433 for PostgreSQL in docker-compose (not default 5432)

**From Story 1.2:**
- Backend validates with trim + check after schema validation for text fields
- Error response format: `{ error: string, code: string, statusCode: number }`
- Always include `required` field in JSON Schema type definitions
- mapTodo handles DB snake_case → API camelCase conversion
- GET returns todos in `created_at DESC` order
- Test pattern: buildApp() factory with fresh Fastify instance per test

**From Story 1.3:**
- TanStack Query v5: use `isPending` not `isLoading`, object args for queryClient methods
- Guard `context?.previous` in onError to prevent cache wipe on undefined context
- Native fetch -- no axios. `satisfies` keyword for type checking request bodies
- `crypto.randomUUID()` used for optimistic client-side IDs

### References

- [Source: _bmad-output/planning-artifacts/epics.md - Epic 2, Story 2.1 (lines 260-300)]
- [Source: _bmad-output/planning-artifacts/prd.md - FR3, FR4, FR5, FR9, FR20, FR21, FR22]
- [Source: _bmad-output/planning-artifacts/architecture.md - API endpoints table, error format, optimistic update pattern, naming conventions]
- [Source: _bmad-output/implementation-artifacts/1-3-task-capture-list-display-ui.md - Existing codebase state, TanStack Query v5 patterns, review findings]
- [Source: server/src/routes/todos/handlers.ts - Existing handler patterns]
- [Source: server/src/routes/todos/schemas.ts - Existing schema patterns]
- [Source: server/src/utils/mapTodo.ts - DB→API field mapping]
- [Source: client/src/hooks/useCreateTodo.ts - Optimistic update pattern to replicate]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

None -- clean implementation with no blockers.

### Completion Notes List

- Added `todoParamsSchema` (UUID validation for `:id` param) and `updateTodoBodySchema` (requires `completed` boolean) to schemas.ts
- Implemented `updateTodo` handler: parameterized UPDATE query, 404 on missing todo, maps through `mapTodo()`, returns 200
- Implemented `deleteTodo` handler: parameterized DELETE query, 404 on missing todo, returns 204 with empty body
- Registered PATCH `/:id` and DELETE `/:id` routes with full JSON Schema validation (params, body, response)
- Added `updateTodo` and `deleteTodo` functions to client `todoApi.ts` following existing fetch patterns
- Created `useToggleTodo` hook with optimistic toggle (maps todo in cache, rolls back on error)
- Created `useDeleteTodo` hook with optimistic delete (filters todo from cache, rolls back on error)
- Added 7 PATCH tests and 4 DELETE tests to `handlers.test.ts` -- all 23 tests pass, 0 regressions
- 100% statement/branch/function/line coverage on all todo route files
- Client TypeScript compiles cleanly, ESLint passes

### Change Log

- 2026-04-02: Implemented Story 2.1 -- PATCH and DELETE `/api/todos/:id` endpoints, client API functions, optimistic mutation hooks, and backend tests

### File List

**Modified:**
- server/src/routes/todos/schemas.ts -- added `todoParamsSchema`, `updateTodoBodySchema`
- server/src/routes/todos/handlers.ts -- added `updateTodo`, `deleteTodo` functions
- server/src/routes/todos/index.ts -- added PATCH and DELETE route registrations
- server/src/routes/todos/handlers.test.ts -- added PATCH and DELETE test suites (11 new tests)
- client/src/api/todoApi.ts -- added `updateTodo`, `deleteTodo` functions

**Created:**
- client/src/hooks/useToggleTodo.ts -- useMutation with optimistic toggle
- client/src/hooks/useDeleteTodo.ts -- useMutation with optimistic delete
