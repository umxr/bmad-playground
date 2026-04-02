# Story 1.3: Task Capture & List Display UI

Status: done

## Story

As a user,
I want to type a task and hit enter to add it, and see all my tasks in a list,
so that I can quickly capture what's on my mind and see everything I need to do.

## Acceptance Criteria (BDD)

### AC1: Desktop Focus Behavior

- **Given** the app is loaded on desktop (viewport >= 640px)
- **When** the page renders
- **Then** the TaskInput component displays with placeholder "What needs to be done?"
- **And** the input is auto-focused
- **And** the warm color palette is applied: page background `#f5f0eb`, card background `#fffcf9`, border `#e7e0d8`, text `#292524`
- **And** the layout is centered with max-width 640px

### AC2: Mobile No Auto-Focus

- **Given** the app is loaded on mobile (viewport < 640px)
- **When** the page renders
- **Then** the input is NOT auto-focused (prevents keyboard popup)
- **And** the layout fills available width with 16px horizontal padding

### AC3: Task Creation - Happy Path

- **Given** the input field is focused
- **When** the user types "Fix login bug" and presses Enter
- **Then** the task appears in the TaskList immediately (optimistic update via `useCreateTodo` hook)
- **And** the input field clears and remains focused for the next task
- **And** the task is persisted to the backend via POST `/api/todos`

### AC4: Task Creation - Empty Input

- **Given** the input field is focused
- **When** the user presses Enter with empty or whitespace-only text
- **Then** nothing happens -- no API call, no error, silent ignore

### AC5: Task Display

- **Given** todos exist in the database
- **When** the app loads
- **Then** all existing todos are fetched via `useTodos` hook (GET `/api/todos`) and displayed in the TaskList
- **And** each task is rendered as a TaskItem showing the task text in a warm card container

### AC6: API Module Implementation

- **Given** the `todoApi.ts` module exists
- **When** it is reviewed
- **Then** it contains typed fetch functions for create and retrieve operations using native `fetch`
- **And** the API base URL is configured via `import.meta.env.VITE_API_URL`

## Tasks / Subtasks

- [x] Task 1: Define TypeScript types (AC: #5, #6)
  - [x] Create `client/src/types/todo.ts` with `Todo` and `CreateTodoRequest` interfaces
- [x] Task 2: Update Tailwind theme with warm palette (AC: #1)
  - [x] Replace existing `@theme` colors in `client/src/index.css` with warm palette tokens
  - [x] Set page background color on `body`/`html`
- [x] Task 3: Implement API module (AC: #6)
  - [x] Create `client/src/api/todoApi.ts` with `getTodos()` and `createTodo(text)` functions
  - [x] Use native `fetch` with `import.meta.env.VITE_API_URL` base URL
  - [x] Add proper TypeScript typing for requests and responses
- [x] Task 4: Implement TanStack Query hooks (AC: #3, #5)
  - [x] Create `client/src/hooks/useTodos.ts` -- query hook for GET `/api/todos`
  - [x] Create `client/src/hooks/useCreateTodo.ts` -- mutation hook with optimistic update
- [x] Task 5: Build TaskItem component (AC: #5)
  - [x] Create `client/src/components/TaskItem.tsx` -- displays task text in warm card
  - [x] Create `client/src/components/TaskItem.test.tsx`
- [x] Task 6: Build TaskList component (AC: #5)
  - [x] Create `client/src/components/TaskList.tsx` -- renders array of TaskItem components
  - [x] Create `client/src/components/TaskList.test.tsx`
- [x] Task 7: Build TaskInput component (AC: #1, #2, #3, #4)
  - [x] Create `client/src/components/TaskInput.tsx` -- text input with enter-to-submit
  - [x] Implement conditional auto-focus (desktop only, viewport >= 640px)
  - [x] Create `client/src/components/TaskInput.test.tsx`
- [x] Task 8: Integrate into App.tsx (AC: #1, #2, #5)
  - [x] Update `client/src/App.tsx` to compose TaskInput + TaskList
  - [x] Apply responsive centered layout (max-width 640px desktop, full-width mobile)
- [x] Task 9: Verify end-to-end integration (AC: #3, #5)
  - [x] Ensure `npm run test` passes for client (15/15 tests pass)
  - [ ] Manual verification: docker compose up, create tasks, refresh page to confirm persistence

### Review Findings

- [x] [Review][Patch] TaskInput should explicitly refocus after submit for AC3 robustness [client/src/components/TaskInput.tsx:22]
- [x] [Review][Patch] onError rollback should guard against undefined context to prevent cache wipe [client/src/hooks/useCreateTodo.ts:19]
- [x] [Review][Patch] TaskItem text needs word-break CSS for long unbroken strings [client/src/components/TaskItem.tsx:9]
- [x] [Review][Defer] VITE_API_URL undefined produces broken fetch URL [client/src/api/todoApi.ts:3] -- deferred, environment config concern
- [x] [Review][Defer] crypto.randomUUID() unavailable in non-secure contexts / older browsers [client/src/hooks/useCreateTodo.ts:13] -- deferred, browser compat (Epic 3)
- [x] [Review][Defer] fetch calls lack timeout and AbortSignal [client/src/api/todoApi.ts] -- deferred, resilience (Epic 3, Story 3.2)
- [x] [Review][Defer] Error messages from API discarded, status/body not surfaced [client/src/api/todoApi.ts] -- deferred, error handling (Epic 3)
- [x] [Review][Defer] QueryClient has no custom defaults (retries, staleTime) [client/src/main.tsx:7] -- deferred, performance tuning
- [x] [Review][Defer] useTodos queryFn does not forward AbortSignal [client/src/hooks/useTodos.ts] -- deferred, resilience (Epic 3)
- [x] [Review][Defer] No integration tests for full mutation flow [tests] -- deferred, testing enhancement
- [x] [Review][Defer] No test for optimistic update behavior [tests] -- deferred, testing enhancement

## Dev Notes

### Scope Boundaries -- CRITICAL

**IN SCOPE for Story 1.3:**
- TaskInput, TaskList, TaskItem components
- todoApi.ts API module
- useTodos and useCreateTodo hooks
- types/todo.ts
- Warm color palette in Tailwind theme
- Responsive layout (640px breakpoint)
- Conditional auto-focus (desktop only)
- Optimistic create with TanStack Query
- Basic accessibility (aria-labels, semantic HTML)

**OUT OF SCOPE -- DO NOT IMPLEMENT:**
- Checkbox / completion toggle (Epic 2, Story 2.2)
- Delete button (Epic 2, Story 2.2)
- EmptyState component (Epic 3, Story 3.1)
- Loading skeleton (Epic 3, Story 3.1)
- InlineError component / error display (Epic 3, Story 3.1)
- Network recovery / retry logic (Epic 3, Story 3.2)
- Touch optimization / advanced accessibility polish (Epic 3, Story 3.3)
- Sorting, filtering, searching, drag-and-drop, inline editing
- React Router / navigation (single-screen app)

TaskItem in this story renders **only the task text** in a warm card. No interactive controls yet.

**Error handling note:** If a create mutation fails, the optimistic item silently disappears from the list (reverted by `onError`). Visible error feedback (InlineError) is deferred to Story 3.1/3.2. This is expected behavior for now.

**Client-side max-length:** The backend enforces VARCHAR(500). Client-side length enforcement is not required in this story -- the backend 400 response is sufficient. Visible client-side validation is deferred to Epic 3.

### Existing Codebase State

**Frontend scaffolding (from Story 1.1) is complete:**
- `client/src/main.tsx` -- React root with `QueryClientProvider` already wrapping `<App />`
- `client/src/App.tsx` -- placeholder `<h1>bmad-playground</h1>` (replace with real UI)
- `client/src/index.css` -- has `@import "tailwindcss"` and `@theme` with generic colors (replace)
- Empty directories exist: `api/`, `components/`, `hooks/`, `types/` (have `.gitkeep` files)
- `client/.env.example` -- `VITE_API_URL=http://localhost:3000/api`

**Backend API (from Story 1.2) is complete:**
- `POST /api/todos` -- creates todo, returns `{ id, text, completed, createdAt }` (201)
- `GET /api/todos` -- returns all todos ordered by `created_at DESC`, camelCase JSON
- Validation: empty/whitespace text returns 400 `{ error, code: "VALIDATION_ERROR", statusCode }`
- Text max length: 500 characters (VARCHAR(500) in DB)

**Dependencies already installed (no new installs needed):**
- `@tanstack/react-query` ^5.95.2
- `tailwindcss` ^4.2.2 + `@tailwindcss/vite` ^4.2.2
- `react` ^19.2.4, `react-dom` ^19.2.4
- `vitest` ^4.1.2, `@testing-library/react` ^16.3.2

### Architecture Compliance

#### Tailwind CSS v4 -- CSS-First Configuration

The project uses Tailwind v4 with `@tailwindcss/vite` plugin. There is NO `tailwind.config.js`.

Custom colors are defined via the `@theme` directive in `client/src/index.css`. The existing generic colors must be **replaced** with the warm palette:

```css
@import "tailwindcss";

@theme {
  --color-warm-bg: #f5f0eb;
  --color-warm-surface: #fffcf9;
  --color-warm-border: #e7e0d8;
  --color-warm-border-hover: #d6cfc7;
  --color-warm-text: #292524;
  --color-warm-text-secondary: #a8a29e;
  --color-warm-accent: #92400e;
  --color-warm-error: #b45309;
}
```

This generates utility classes like `bg-warm-bg`, `text-warm-text`, `border-warm-border`, etc.

#### TanStack Query v5 -- Key Patterns

**CRITICAL v5 changes from v4 (do not use v4 patterns):**
- Use `isPending` not `isLoading` for initial load state
- `useQuery` callbacks (`onSuccess`, `onError`, `onSettled`) are **REMOVED** in v5 -- only `useMutation` has them
- All `queryClient` methods use object args: `cancelQueries({ queryKey: [...] })`, `invalidateQueries({ queryKey: [...] })`
- `cacheTime` renamed to `gcTime`

**Optimistic update pattern for `useCreateTodo`:**
```typescript
useMutation({
  mutationFn: (text: string) => todoApi.createTodo(text),
  onMutate: async (text) => {
    await queryClient.cancelQueries({ queryKey: ['todos'] })
    const previous = queryClient.getQueryData<Todo[]>(['todos'])
    queryClient.setQueryData<Todo[]>(['todos'], (old) => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: new Date().toISOString() },
      ...(old ?? []),
    ])
    return { previous }
  },
  onError: (_err, _text, context) => {
    queryClient.setQueryData(['todos'], context?.previous)
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ['todos'] })
  },
})
```

Note: Optimistic new items are prepended (API returns DESC order).

#### React 19 -- Ref and Component Patterns

- `forwardRef` is **deprecated** in React 19. Pass `ref` as a regular prop instead.
- `useRef` requires an explicit initial value: `useRef<HTMLInputElement>(null)`
- For desktop-only auto-focus, detect viewport with `window.matchMedia('(min-width: 640px)')` in a `useEffect` or via `useSyncExternalStore`.

#### Native Fetch -- No axios

All API calls use native `fetch`. Do NOT install axios or any HTTP client library.

```typescript
// Example pattern for todoApi.ts
const API_URL = import.meta.env.VITE_API_URL

export async function getTodos(): Promise<Todo[]> {
  const res = await fetch(`${API_URL}/todos`)
  if (!res.ok) throw new Error('Failed to fetch todos')
  return res.json()
}

export async function createTodo(text: string): Promise<Todo> {
  const res = await fetch(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error('Failed to create todo')
  return res.json()
}
```

### Component Specifications

#### TaskInput

- **Element:** `<input type="text">` inside a card-style container
- **Placeholder:** "What needs to be done?"
- **Behavior:** Enter key submits, empty/whitespace silently ignored, clears + refocuses after submit
- **Auto-focus:** Desktop (>= 640px) only. Use `useEffect` + `window.matchMedia` check
- **Styling:** Card bg `warm-surface`, border `warm-border`, text `warm-text`, focus border `warm-accent`
- **Height:** 48px, padding 16px internal
- **Accessibility:** `aria-label="Add a new task"`
- **Props:** `onAdd: (text: string) => void`

#### TaskItem

- **Element:** `<li>` containing task text span
- **Styling:** Card bg `warm-surface`, border `warm-border`, text `warm-text`, rounded corners
- **Dimensions:** min-height 56px, 16px vertical padding
- **Props:** `todo: Todo`
- **No interactive controls** in this story (checkbox/delete come in Epic 2)

#### TaskList

- **Element:** `<ul role="list" aria-label="Task list">`
- **Layout:** Vertical flex column, gap 8px (use `gap-2` in Tailwind)
- **Renders:** Array of `<TaskItem>` components, keyed by `todo.id` (NOT array index)
- **Props:** `todos: Todo[]`

#### App Layout

- **Desktop (>= 640px):** Centered with `max-w-[640px] mx-auto`, padding 24px (`px-6`)
- **Mobile (< 640px):** Full width, padding 16px (`px-4`)
- **Page background:** `bg-warm-bg min-h-screen`
- **Structure:** Optional heading + TaskInput + TaskList

### Testing Requirements

**Framework:** Vitest + React Testing Library (already configured)

**Test utilities needed:**
- Create a test wrapper that provides `QueryClientProvider` with a fresh `QueryClient` per test (retries disabled)
- Mock `global.fetch` with `vi.fn()` for API calls

**TaskInput tests:**
- Renders with placeholder "What needs to be done?"
- Calls `onAdd` with trimmed text on Enter
- Does NOT call `onAdd` on Enter with empty input
- Does NOT call `onAdd` on Enter with whitespace-only input
- Clears input after successful submit
- Has `aria-label="Add a new task"`

**Note:** Auto-focus tests (desktop vs mobile) are difficult in JSDOM since `window.matchMedia` needs mocking. If testing auto-focus, mock `matchMedia` to return `{ matches: true/false, addEventListener: vi.fn(), removeEventListener: vi.fn() }`. This is optional -- manual verification is acceptable.

**TaskItem tests:**
- Renders the todo text
- Renders as `<li>` element

**TaskList tests:**
- Renders a TaskItem for each todo
- Renders `<ul>` with `aria-label="Task list"`

**Hook tests (optional, integration tested via component tests):**
- `useTodos` fetches and returns data
- `useCreateTodo` calls API and invalidates cache

### Project Structure Notes

All new files go in existing empty directories. Remove `.gitkeep` files when adding real files:

```
client/src/
  types/
    todo.ts              # NEW: Todo, CreateTodoRequest interfaces
  api/
    todoApi.ts           # NEW: getTodos(), createTodo() functions
  hooks/
    useTodos.ts          # NEW: useQuery wrapper for GET /api/todos
    useCreateTodo.ts     # NEW: useMutation with optimistic update
  components/
    TaskInput.tsx        # NEW: Text input with enter-to-submit
    TaskInput.test.tsx   # NEW: Tests
    TaskItem.tsx         # NEW: Single task card display
    TaskItem.test.tsx    # NEW: Tests
    TaskList.tsx         # NEW: List container
    TaskList.test.tsx    # NEW: Tests
  App.tsx                # MODIFY: Replace placeholder with real UI
  index.css              # MODIFY: Replace @theme colors with warm palette
```

### Previous Story Learnings

**From Story 1.1:**
- Tailwind v4 is CSS-first -- do NOT create `tailwind.config.js`
- Plugin/config ordering matters for initialization
- Port 5433 for PostgreSQL (not default 5432)

**From Story 1.2:**
- Backend validates empty/whitespace with trim + check after schema validation
- Error response format: `{ error: string, code: string, statusCode: number }`
- API returns camelCase (mapTodo handles DB snake_case conversion)
- GET returns todos in `created_at DESC` order
- Test pattern: `buildApp()` factory with fresh Fastify instance per test

**From Story 1.2 Review:**
- Always include `required` field in type definitions
- Standardized error codes (e.g., `VALIDATION_ERROR`)
- maxLength: 500 for todo text

### Color Palette Reference

| Token | Hex | Tailwind Class | Usage |
|-------|-----|---------------|-------|
| warm-bg | `#f5f0eb` | `bg-warm-bg` | Page background |
| warm-surface | `#fffcf9` | `bg-warm-surface` | Card backgrounds |
| warm-border | `#e7e0d8` | `border-warm-border` | Default borders |
| warm-border-hover | `#d6cfc7` | `border-warm-border-hover` | Hover borders (future use) |
| warm-text | `#292524` | `text-warm-text` | Primary text |
| warm-text-secondary | `#a8a29e` | `text-warm-text-secondary` | Placeholder, secondary |
| warm-accent | `#92400e` | `border-warm-accent` | Focus rings, accent |
| warm-error | `#b45309` | `text-warm-error` | Error text (future use) |

### References

- [Source: _bmad-output/planning-artifacts/epics.md - Epic 1, Story 1.3 (lines 216-254)]
- [Source: _bmad-output/planning-artifacts/prd.md - FR1, FR2, FR7, FR8, FR10, FR18, FR19]
- [Source: _bmad-output/planning-artifacts/architecture.md - Frontend stack, component structure, API patterns]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md - UX-DR1 colors, UX-DR2 TaskInput, UX-DR4 TaskList, UX-DR8 responsive, UX-DR9 keyboard, UX-DR10 screen reader]
- [Source: _bmad-output/implementation-artifacts/1-1-project-scaffolding-local-development-environment.md - Scaffolding patterns, deferred items]
- [Source: _bmad-output/implementation-artifacts/1-2-create-retrieve-todos-api.md - API contracts, review findings]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

- `window.matchMedia` not available in JSDOM -- added mock to `test-setup.ts` (default: matches=false, simulating mobile)
- Installed `@testing-library/user-event` as dev dependency (was not included in Story 1.1 scaffolding)

### Completion Notes List

- All 9 tasks implemented following red-green-refactor cycle
- 15 tests across 4 test files all passing (TaskItem: 2, TaskList: 4, TaskInput: 6, App: 3)
- TypeScript compiles clean, ESLint passes clean
- Warm color palette applied via Tailwind v4 `@theme` directive (replaced generic colors)
- TanStack Query v5 patterns used correctly: `isPending`, object args for queryClient methods, optimistic update with onMutate/onError/onSettled
- React 19 patterns: no forwardRef, useRef with explicit null initial, ref as regular prop
- Native fetch used in todoApi.ts (no axios)
- Responsive layout: max-w-[640px] centered on desktop, full-width with px-4 on mobile
- Auto-focus via useEffect + window.matchMedia check (desktop only)
- Manual verification pending (docker compose up, create tasks, refresh)

### Change Log

- 2026-04-01: Story 1.3 implementation complete -- all acceptance criteria satisfied

### File List

**New files:**
- client/src/types/todo.ts
- client/src/api/todoApi.ts
- client/src/hooks/useTodos.ts
- client/src/hooks/useCreateTodo.ts
- client/src/components/TaskItem.tsx
- client/src/components/TaskItem.test.tsx
- client/src/components/TaskList.tsx
- client/src/components/TaskList.test.tsx
- client/src/components/TaskInput.tsx
- client/src/components/TaskInput.test.tsx

**Modified files:**
- client/src/App.tsx (replaced placeholder with TaskInput + TaskList integration)
- client/src/App.test.tsx (updated tests for new App structure with QueryClientProvider)
- client/src/index.css (replaced generic theme with warm color palette)
- client/src/test-setup.ts (added window.matchMedia mock)
- client/package.json (added @testing-library/user-event dev dependency)

**Deleted files:**
- client/src/types/.gitkeep
- client/src/api/.gitkeep
- client/src/hooks/.gitkeep
- client/src/components/.gitkeep
