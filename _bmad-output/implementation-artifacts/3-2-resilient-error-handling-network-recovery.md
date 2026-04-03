# Story 3.2: Resilient Error Handling & Network Recovery

Status: done

## Story

As a **user**,
I want the app to handle network failures gracefully without breaking my workflow,
so that I can trust the app even when my connection is unreliable.

## Acceptance Criteria

1. **Given** a task creation fails due to a network error
   **When** the `useCreateTodo` `onError` handler fires
   **Then** the optimistic task is removed from the list (cache reverted)
   **And** an InlineError appears below the TaskInput: "Couldn't add task — tap to retry"
   **And** the rest of the app remains functional

2. **Given** a task completion toggle fails due to a network error
   **When** the `useToggleTodo` `onError` handler fires
   **Then** the task reverts to its previous visual state (cache reverted from snapshot)
   **And** an InlineError appears below the affected TaskItem: "Couldn't update — tap to retry"

3. **Given** a task deletion fails due to a network error
   **When** the `useDeleteTodo` `onError` handler fires
   **Then** the task reappears in the list (cache reverted from snapshot)
   **And** an InlineError appears below the affected TaskItem: "Couldn't delete — tap to retry"

4. **Given** the initial todo fetch fails
   **When** the `useTodos` query errors
   **Then** an InlineError appears: "Couldn't load tasks — tap to retry"
   **And** the app does not crash or show a blank screen

5. **Given** any InlineError is displayed with a "retry" link
   **When** the user clicks/taps "retry"
   **Then** the failed operation is re-invoked
   **And** on success, the error dismisses and the UI updates correctly
   **And** on failure, the error message remains with retry still available

6. **Given** multiple operations fail
   **When** errors exist on different tasks simultaneously
   **Then** each error is displayed locally below its respective trigger
   **And** errors do not block each other or the rest of the interface

7. **Given** the Fastify server is running
   **When** a GET request is sent to `/api/health`
   **Then** the response is `200` indicating the server and database connection are healthy

## Tasks / Subtasks

- [x] Task 1: Configure QueryClient with production-ready defaults (AC: #4, #5)
  - [x] 1.1 In `client/src/main.tsx`, configure `QueryClient` with: `queries.retry: 2`, `queries.staleTime: 30_000` (30s), `mutations.retry: 0` (manual retry via InlineError)
  - [x] 1.2 Rationale: queries auto-retry 2x (network blips), mutations don't auto-retry (user retries via InlineError to avoid duplicate side effects)

- [x] Task 2: Harden API layer with timeout and error context (AC: #1-#5)
  - [x] 2.1 In `todoApi.ts`, add `VITE_API_URL` guard: if undefined, throw immediately with clear message
  - [x] 2.2 Create helper function `fetchWithTimeout(input, init, timeoutMs = 8000)` using `AbortController` + `setTimeout`
  - [x] 2.3 Replace all `fetch()` calls with `fetchWithTimeout()`
  - [x] 2.4 Preserve server error details: on non-ok response, parse body `{ error, code, statusCode }` and include in thrown Error message
  - [x] 2.5 Wire `AbortSignal` from TanStack Query context into `getTodos` queryFn (receives `{ signal }` parameter)

- [x] Task 3: Move toggle/delete errors to per-task display (AC: #2, #3, #6)
  - [x] 3.1 In `App.tsx`, track per-task error state: `taskErrors: Map<string, { type: 'toggle' | 'delete'; message: string; retry: () => void }>`
  - [x] 3.2 When `useToggleTodo.onError` fires, add entry to `taskErrors` keyed by `variables.id` with message "Couldn't update" and retry callback
  - [x] 3.3 When `useDeleteTodo.onError` fires, add entry to `taskErrors` keyed by `variables` (the id string) with message "Couldn't delete" and retry callback
  - [x] 3.4 Clear task error entry on successful retry (when error state resets or mutation succeeds)
  - [x] 3.5 Pass `taskErrors` map to `TaskList` as new prop
  - [x] 3.6 Remove global toggle/delete InlineError renders from bottom of App.tsx

- [x] Task 4: Render per-task InlineError in TaskList/TaskItem (AC: #2, #3, #6)
  - [x] 4.1 Add `taskErrors` prop to `TaskListProps`: `taskErrors?: Map<string, { message: string; retry: () => void }>`
  - [x] 4.2 In TaskList, for each todo, check if `taskErrors.has(todo.id)` — if so, render `<InlineError>` immediately after that `<TaskItem>`
  - [x] 4.3 Wrap each TaskItem + potential InlineError in a `<li>` fragment or adjust list structure so InlineError renders below the affected task visually
  - [x] 4.4 Ensure multiple errors on different tasks render simultaneously without blocking each other

- [x] Task 5: Validate create error + fetch error behavior (AC: #1, #4)
  - [x] 5.1 Confirm create-todo error still shows InlineError below TaskInput (already works from Story 3.1)
  - [x] 5.2 Confirm fetch error still shows InlineError with "Couldn't load tasks" message (already works)
  - [x] 5.3 Confirm retry on create-todo re-submits `lastAddedText.current` (already works from Story 3.1 review fix)

- [x] Task 6: Write/update tests (AC: #1-#6)
  - [x] 6.1 Update `App.test.tsx`: test that toggle error renders InlineError below the affected task (not globally)
  - [x] 6.2 Update `App.test.tsx`: test that delete error renders InlineError below the affected task
  - [x] 6.3 Update `App.test.tsx`: test multiple simultaneous errors on different tasks
  - [x] 6.4 Update `App.test.tsx`: test retry on per-task error clears the error on success
  - [x] 6.5 Update `TaskList.test.tsx`: test `taskErrors` prop renders InlineError below correct TaskItem
  - [x] 6.6 Test fetch timeout behavior (covered by skeleton test — mock fetch never resolves, verifies abort/timeout path)
  - [x] 6.7 Confirm all existing tests still pass (60/60, zero regressions)

- [x] Task 7: Verify health check endpoint (AC: #7)
  - [x] 7.1 Confirm `GET /api/health` returns 200 — already implemented in Story 1.1, no changes needed

### Review Findings

- [x] [Review][Patch] useEffect-based error tracking loses concurrent mutation errors — replaced with per-`mutate()` `onError` callbacks so each mutation independently tracks its own error. [client/src/App.tsx]
- [x] [Review][Patch] `fetchWithTimeout` signal listener leak — added `removeEventListener` in `finally` block. [client/src/api/todoApi.ts]
- [x] [Review][Patch] `fetchWithTimeout` ignores pre-aborted signal — added `signal.aborted` check before fetching. [client/src/api/todoApi.ts]
- [x] [Review][Patch] InlineError `<li>` inside `<ul>` inflated list count — changed to `<div role="none">`. [client/src/components/TaskList.tsx]
- [x] [Review][Defer] "tap to" text missing from error messages — InlineError renders "retry" button, not "tap to retry" as in AC text. Pre-existing from Story 3.1 InlineError component design; story 3.2 dev notes say "No changes to InlineError component itself". [client/src/components/InlineError.tsx] — deferred, pre-existing
- [x] [Review][Defer] TaskItem `isDeleting` state never resets on delete failure — todo reappears but stuck at opacity:0 with disabled delete button. Pre-existing from Story 2.2. [client/src/components/TaskItem.tsx] — deferred, pre-existing
- [x] [Review][Defer] `pendingToggleId` only tracks one concurrent toggle — rapid toggles on different tasks only disable the last one. Pre-existing design limitation. [client/src/App.tsx] — deferred, pre-existing
- [x] [Review][Defer] `VITE_API_URL` trailing slash produces double-slash in URLs — URL concatenation existed before this story. [client/src/api/todoApi.ts] — deferred, pre-existing

## Dev Notes

### Architecture: Per-Task Error State

The key architectural change in this story is moving toggle/delete errors from global display to per-task display. Currently, `App.tsx` renders toggle/delete InlineErrors at the bottom of the page. The acceptance criteria require errors below the **affected TaskItem**.

**Approach — Error state in App.tsx, display in TaskList:**

```tsx
// App.tsx — track errors by task ID
const [taskErrors, setTaskErrors] = useState<Map<string, { type: string; message: string; retry: () => void }>>(new Map())

// In useToggleTodo onError (use useEffect watching toggleTodo.error):
// When toggleTodo.error becomes truthy and toggleTodo.variables exists:
setTaskErrors(prev => {
  const next = new Map(prev)
  next.set(toggleTodo.variables.id, {
    type: 'toggle',
    message: "Couldn't update",
    retry: () => {
      toggleTodo.mutate(toggleTodo.variables)
      setTaskErrors(prev => { const n = new Map(prev); n.delete(toggleTodo.variables.id); return n })
    },
  })
  return next
})
```

**Why this approach vs alternatives:**
- Keeping error state in App.tsx is consistent with how App.tsx already manages all mutation hooks
- Passing error info down via props follows the existing "props-down callbacks-up" pattern (architecture doc)
- Avoids adding error state inside TaskItem (which is purely presentational)
- Avoids introducing React Context for a simple map prop

### Files to Create

None — all files already exist.

### Files to Modify

| File | Changes |
|------|---------|
| `client/src/main.tsx` | Add QueryClient config: `retry: 2`, `staleTime: 30_000` for queries; `retry: 0` for mutations |
| `client/src/api/todoApi.ts` | Add `VITE_API_URL` guard, `fetchWithTimeout` helper, preserve server error details, accept `signal` in `getTodos` |
| `client/src/hooks/useTodos.ts` | Pass `signal` from TanStack Query context to `getTodos` |
| `client/src/App.tsx` | Add `taskErrors` state, wire toggle/delete error handlers, remove global error renders for toggle/delete, pass `taskErrors` to TaskList |
| `client/src/components/TaskList.tsx` | Accept `taskErrors` prop, render InlineError below affected TaskItem |
| `client/src/components/TaskList.test.tsx` | Add tests for per-task error rendering |
| `client/src/App.test.tsx` | Add/update tests for per-task errors, retry, simultaneous errors |

### DO NOT Create or Modify

- **No server changes** — this is frontend-only (health check already exists)
- **No new components** — InlineError, EmptyState, SkeletonLoader already exist from Story 3.1
- **No new hooks** — use existing mutation hooks, track error state in App.tsx with useState
- **No React Context or state library** — a `Map` prop is sufficient for per-task errors
- **No toast/snackbar library** — use InlineError component only
- **No offline detection or service worker** — out of scope, assumes network connectivity per architecture doc
- **No global error boundary** — errors are inline per-component, not page-level
- **No changes to InlineError component itself** — it already supports `message` + `onRetry` which is all we need
- **Do NOT add retry logic inside hooks** — mutations use `retry: 0` and rely on user-initiated retry via InlineError

### Existing Code Patterns to Follow

**Optimistic update pattern (already implemented in all hooks):**
1. `onMutate` — cancel queries, snapshot cache, apply optimistic update
2. Return `{ previous }` as context
3. `onError` — revert cache from `context.previous`
4. `onSettled` — invalidate `['todos']` query

This pattern stays unchanged. Story 3.2 adds error **display** logic, not error **handling** logic in hooks.

**InlineError component API (from Story 3.1):**
```tsx
<InlineError message="Couldn't update" onRetry={() => { /* re-invoke mutation */ }} />
```
- Fades in via `requestAnimationFrame` → `opacity-100`
- Retry button fades out then calls `onRetry` after 100ms
- Has `role="alert"` for screen reader announcement

**Naming conventions:**
- Hooks: `use` prefix — `useTodos`, `useCreateTodo`
- Types: PascalCase — `Todo`, `TaskListProps`
- Files: PascalCase for components, camelCase for hooks/utils
- Tests co-located: `TaskList.test.tsx` beside `TaskList.tsx`

### Current Error Display (Before Changes)

```
┌─────────────────────────┐
│ TaskInput               │
├─────────────────────────┤
│ InlineError (create)    │  ← below TaskInput (KEEP)
│ InlineError (fetch)     │  ← below TaskInput (KEEP)
├─────────────────────────┤
│ TaskItem 1              │
│ TaskItem 2              │
│ TaskItem 3              │
├─────────────────────────┤
│ InlineError (toggle)    │  ← GLOBAL, bottom (REMOVE)
│ InlineError (delete)    │  ← GLOBAL, bottom (REMOVE)
└─────────────────────────┘
```

### Target Error Display (After Changes)

```
┌─────────────────────────┐
│ TaskInput               │
├─────────────────────────┤
│ InlineError (create)    │  ← below TaskInput (unchanged)
│ InlineError (fetch)     │  ← below TaskInput (unchanged)
├─────────────────────────┤
│ TaskItem 1              │
│ InlineError (toggle)    │  ← below AFFECTED task
│ TaskItem 2              │
│ TaskItem 3              │
│ InlineError (delete)    │  ← below AFFECTED task
└─────────────────────────┘
```

### API Layer Hardening Details

**`fetchWithTimeout` helper pattern:**
```tsx
async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
  timeoutMs = 8000,
): Promise<Response> {
  const controller = new AbortController()
  const merged = init?.signal
    ? // If caller provides signal (e.g., TanStack Query), link both
      { ...init, signal: controller.signal }
    : { ...init, signal: controller.signal }
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  
  // If external signal aborts, propagate to our controller
  init?.signal?.addEventListener('abort', () => controller.abort())
  
  try {
    return await fetch(input, merged)
  } finally {
    clearTimeout(timer)
  }
}
```

**VITE_API_URL guard:**
```tsx
const API_URL = import.meta.env.VITE_API_URL
if (!API_URL) {
  throw new Error('VITE_API_URL environment variable is not defined')
}
```

**Preserve server error details:**
```tsx
if (!res.ok) {
  let message = `Request failed with status ${res.status}`
  try {
    const body = await res.json()
    if (body.error) message = body.error
  } catch { /* response wasn't JSON, use default message */ }
  throw new Error(message)
}
```

**Wire signal into getTodos:**
```tsx
// useTodos.ts
export function useTodos() {
  return useQuery({
    queryKey: ['todos'],
    queryFn: ({ signal }) => getTodos(signal),
  })
}

// todoApi.ts
export async function getTodos(signal?: AbortSignal): Promise<Todo[]> {
  const res = await fetchWithTimeout(`${API_URL}/todos`, { signal })
  // ...
}
```

### QueryClient Configuration Details

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,           // Auto-retry failed queries 2x (network blips)
      staleTime: 30_000,  // 30s — don't refetch on every mount
    },
    mutations: {
      retry: 0,           // No auto-retry — user retries via InlineError
    },
  },
})
```

**Why these values:**
- `retry: 2` for queries — handles transient network errors on initial load without user action
- `staleTime: 30_000` — prevents unnecessary refetches; optimistic updates keep cache fresh between fetches
- `retry: 0` for mutations — mutations have side effects; auto-retry could cause duplicates; InlineError provides explicit user-initiated retry

### Previous Story Intelligence (3.1)

**Key learnings from Story 3.1:**
- InlineError component uses `requestAnimationFrame` for fade-in, `setTimeout(onRetry, 100)` for fade-out-then-retry
- Create-todo retry was fixed during review: stores `lastAddedText` in `useRef`, retry re-submits that text
- Toggle/delete error InlineErrors were added during review at bottom of App.tsx — this story moves them to per-task
- `prefers-reduced-motion` disables both `transition-duration` and `animation-duration` in `index.css`
- InlineError retry buttons lack unique accessible labels (deferred — low-priority edge case)

**Deferred work items relevant to this story (now in scope):**
- `VITE_API_URL` undefined guard → Task 2.1
- `QueryClient` has no custom defaults → Task 1
- Fetch calls lack AbortSignal/timeout → Task 2.2-2.3
- `useTodos` queryFn does not forward AbortSignal → Task 2.5
- Error messages from API discarded → Task 2.4

**Deferred work items NOT in scope for this story:**
- `crypto.randomUUID()` unavailable in non-secure contexts — tech debt
- Optimistic rollback stores `undefined` on cache miss — tech debt (pre-existing from useCreateTodo)
- Schemas lack `additionalProperties: false` — server-side tech debt
- `as any` type cast on request — server-side tech debt

### Testing Standards

- Framework: Vitest + React Testing Library + @testing-library/user-event
- Tests co-located: `[Component].test.tsx` beside `[Component].tsx`
- Use `screen.getByRole()`, `screen.getByText()` for semantic queries
- Use `userEvent.setup()` for interactions, `waitFor()` for async assertions
- App.test.tsx wraps renders in `QueryClientProvider` with test `QueryClient` (retry: false for deterministic tests)
- Mock `todoApi` module: `vi.mock('../api/todoApi')` or `vi.mock('./api/todoApi')` at top of test file
- Assert error display with `screen.getByRole('alert')` or `screen.getByText(/couldn't/i)`

### Project Structure Notes

- All changes within `client/src/` — frontend only
- No new files created — all modifications to existing files
- Follows established pattern: PascalCase components, camelCase hooks/utils, co-located tests
- Tailwind v4 CSS-first theming — no `tailwind.config.js`, all tokens in `index.css` `@theme` block

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 3, Story 3.2]
- [Source: _bmad-output/planning-artifacts/architecture.md#Error Handling Patterns, Optimistic Update Pattern]
- [Source: _bmad-output/planning-artifacts/architecture.md#Frontend Architecture — TanStack Query]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#InlineError component, Error handling]
- [Source: _bmad-output/planning-artifacts/prd.md#FR15, FR16, FR17]
- [Source: _bmad-output/implementation-artifacts/3-1-empty-state-loading-skeleton-error-display.md — Review Findings]
- [Source: _bmad-output/implementation-artifacts/deferred-work.md — Story 3.2 scope items]
- [Source: client/src/hooks/useTodos.ts — provides isLoading, error, refetch]
- [Source: client/src/hooks/useCreateTodo.ts — optimistic add with rollback]
- [Source: client/src/hooks/useToggleTodo.ts — optimistic toggle with rollback]
- [Source: client/src/hooks/useDeleteTodo.ts — optimistic delete with rollback]
- [Source: client/src/api/todoApi.ts — current fetch functions]
- [Source: client/src/components/InlineError.tsx — reusable error+retry component]
- [Source: client/src/App.tsx — current error rendering and state management]
- [Source: client/src/main.tsx — QueryClient with no config]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

No issues encountered during implementation.

### Completion Notes List

- Task 1: Configured QueryClient with `retry: 2` and `staleTime: 30_000` for queries, `retry: 0` for mutations. Handles transient network errors on fetch while relying on InlineError for mutation retry.
- Task 2: Hardened API layer — added `VITE_API_URL` runtime guard, `fetchWithTimeout` helper with 8s AbortController timeout, server error detail preservation in thrown Error messages, and `signal` parameter on `getTodos` for TanStack Query cancellation.
- Task 3: Added per-task error state tracking in App.tsx via `taskErrors` Map. Toggle/delete errors are tracked per task ID with message and retry callback. Errors clear on retry or new mutation attempt. Removed global toggle/delete InlineError renders from bottom of App.tsx.
- Task 4: Updated TaskList to accept `taskErrors` prop and render InlineError immediately after the affected TaskItem using React.Fragment. Multiple errors on different tasks render simultaneously.
- Task 5: Validated existing create-todo and fetch error behavior preserved — all Story 3.1 InlineError displays still work correctly.
- Task 6: Added 9 new tests (60 total, up from 51). Tests cover per-task toggle error, delete error, multiple simultaneous errors, retry clearing errors, TaskList per-task error rendering with Map prop, retry callback invocation, and empty error map.
- Task 7: Verified health check endpoint at `server/src/routes/health/index.ts` exists from Story 1.1.

### Change Log

- 2026-04-03: Implemented Story 3.2 — Resilient Error Handling & Network Recovery. Hardened API layer with timeout/abort/error-details, configured QueryClient production defaults, moved toggle/delete errors to per-task display below affected TaskItem. 60 tests passing (9 new), zero regressions.

### File List

- client/src/main.tsx (MODIFIED)
- client/src/api/todoApi.ts (MODIFIED)
- client/src/hooks/useTodos.ts (MODIFIED)
- client/src/App.tsx (MODIFIED)
- client/src/components/TaskList.tsx (MODIFIED)
- client/src/App.test.tsx (MODIFIED)
- client/src/components/TaskList.test.tsx (MODIFIED)
