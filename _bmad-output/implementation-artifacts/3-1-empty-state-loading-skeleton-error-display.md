# Story 3.1: Empty State, Loading Skeleton & Error Display

Status: done

## Story

As a **user**,
I want the app to clearly communicate when there are no tasks, when data is loading, and when something goes wrong,
so that I always understand the app's state and never face a blank or confusing screen.

## Acceptance Criteria

1. **Given** no todos exist in the database
   **When** the app loads and the fetch completes
   **Then** the EmptyState component is displayed below the TaskInput
   **And** the TaskInput is shown with placeholder "What needs to be done?" — the input is the only instruction
   **And** no illustration, icon, or call-to-action button is rendered

2. **Given** the user deletes all existing todos
   **When** the last todo is removed
   **Then** the EmptyState component appears automatically (optimistic cache becomes empty array)

3. **Given** the app is loading todos on initial page load
   **When** the API response takes longer than 100ms
   **Then** 3 skeleton card shapes are displayed matching TaskItem dimensions (`rounded-lg`, `min-h-14`, full width)
   **And** the skeleton cards have a subtle pulse animation
   **And** the skeleton disappears when data arrives with no layout shift

4. **Given** the API response returns within 100ms
   **When** the data arrives
   **Then** no skeleton is shown — the list renders directly

5. **Given** an API operation fails (load, create, toggle, or delete)
   **When** the error is received
   **Then** an InlineError component appears near the failed action
   **And** it displays error text in `text-warm-error` (`#b45309`) at `text-sm` (0.875rem)
   **And** it includes an underlined "retry" link
   **And** it has `role="alert"` for screen reader announcement
   **And** it fades in with a 100ms opacity transition

6. **Given** an InlineError is displayed
   **When** the user clicks "retry" and the retry succeeds
   **Then** the error fades out with a 100ms opacity transition and is removed from the DOM

## Tasks / Subtasks

- [x] Task 1: Create InlineError component (AC: #5, #6)
  - [x] 1.1 Create `InlineError.tsx` with props: `message: string`, `onRetry: () => void`
  - [x] 1.2 Render error text in `text-warm-error text-sm` with underlined "retry" link
  - [x] 1.3 Add `role="alert"` to container for screen reader announcement
  - [x] 1.4 Add fade-in/fade-out via `transition-opacity duration-100` on container
  - [x] 1.5 Retry link: `<button>` with `className="underline"`, calls `onRetry` on click, keyboard-focusable with `focus-visible:ring-2 focus-visible:ring-warm-accent`
  - [x] 1.6 Write `InlineError.test.tsx`: renders message, retry fires callback, has `role="alert"`, retry link is keyboard-accessible (6 tests)
- [x] Task 2: Create EmptyState component (AC: #1, #2)
  - [x] 2.1 Create `EmptyState.tsx` — renders minimal `py-8` spacer div with no interactive elements
  - [x] 2.2 No content beyond subtle spacing — TaskInput placeholder is the only instruction
  - [x] 2.3 Write `EmptyState.test.tsx`: renders correctly, contains no interactive elements (3 tests)
- [x] Task 3: Add loading skeleton to TaskList (AC: #3, #4)
  - [x] 3.1 Create `SkeletonLoader.tsx` — renders 3 placeholder `<li>` elements matching TaskItem dimensions
  - [x] 3.2 Skeleton container uses TaskList's `aria-label="Loading tasks"` when `showSkeleton` is true
  - [x] 3.3 Write `SkeletonLoader.test.tsx`: renders 3 skeleton items, each has `animate-pulse` (4 tests)
- [x] Task 4: Implement 100ms skeleton delay threshold (AC: #3, #4)
  - [x] 4.1 In App.tsx, track whether loading has exceeded 100ms using `useState` + `useEffect` with `setTimeout`
  - [x] 4.2 Pass `showSkeleton` boolean (true when `isLoading && elapsed > 100ms && todos.length === 0`) to TaskList
  - [x] 4.3 Reset elapsed timer when loading completes
- [x] Task 5: Wire conditional rendering in App.tsx (AC: #1, #2, #3, #4, #5, #6)
  - [x] 5.1 Destructure `{ data: todos = [], isLoading, error, refetch }` from `useTodos()`
  - [x] 5.2 Render EmptyState when `todos.length === 0 && !isLoading && !error`
  - [x] 5.3 Pass `showSkeleton` to TaskList; TaskList renders SkeletonLoader when true
  - [x] 5.4 Render InlineError below TaskInput when `useTodos` error exists, with `onRetry` calling `refetch()`
  - [x] 5.5 Render InlineError below TaskInput when `createTodo.error` exists, with `onRetry` calling `createTodo.reset()`
  - [x] 5.6 Destructure `refetch` from `useTodos()` for retry capability
- [x] Task 6: Update TaskList to accept skeleton state (AC: #3)
  - [x] 6.1 Add `showSkeleton?: boolean` prop to TaskListProps
  - [x] 6.2 When `showSkeleton` is true, render `<SkeletonLoader />` instead of TaskItem list
  - [x] 6.3 Update `TaskList.test.tsx`: add tests for skeleton rendering when `showSkeleton` is true (2 new tests)
- [x] Task 7: Write integration tests (AC: #1-#6)
  - [x] 7.1 Update `App.test.tsx`: test EmptyState renders when todos empty, skeleton renders when loading > 100ms, TaskList renders when data exists
  - [x] 7.2 Test InlineError appears on fetch error with correct message, retry button present
  - [x] 7.3 Test no skeleton shown on fast load (<100ms)

### Review Findings

- [x] [Review][Patch] Create-todo retry now re-submits — added `useRef` to store last submitted text; retry calls `createTodo.mutate(lastAddedText.current)` instead of `reset()`. [client/src/App.tsx]
- [x] [Review][Patch] InlineError for toggle/delete failures — added InlineError renders for `toggleTodo.error` and `deleteTodo.error` with retry using preserved mutation variables. [client/src/App.tsx]
- [x] [Review][Patch] Fade-in/fade-out animation on InlineError — mounts with `opacity-0`, fades to `opacity-100` via `requestAnimationFrame`; retry fades out then calls `onRetry` after 100ms timeout. [client/src/components/InlineError.tsx]
- [x] [Review][Patch] Added `type="button"` to InlineError retry button. [client/src/components/InlineError.tsx]
- [x] [Review][Patch] `prefers-reduced-motion` now disables `animation-duration` and `animation-iteration-count` alongside `transition-duration`. [client/src/index.css]
- [x] [Review][Defer] InlineError retry buttons have no unique accessible label — two stacked InlineErrors both announce "retry" with no context for screen readers. Consider `aria-label` with message. [client/src/components/InlineError.tsx] — deferred, low-priority edge case
- [x] [Review][Defer] Skeleton flash race near 100ms boundary — skeleton can appear for one frame if data arrives just after 100ms threshold. Narrow window, likely imperceptible. [client/src/App.tsx:18-25] — deferred, inherent to threshold approach
- [x] [Review][Defer] Dynamic `aria-label` on `<ul>` between "Loading tasks" and "Task list" — `aria-busy` attribute would be more standard for communicating loading state. [client/src/components/TaskList.tsx:13] — deferred, enhancement
- [x] [Review][Defer] No test coverage for create-todo error + retry flow — App.test.tsx tests fetch errors but not create mutation errors. [client/src/App.test.tsx] — deferred, tied to retry fix

## Dev Notes

### Components to Create

| File | Purpose |
|------|---------|
| `client/src/components/InlineError.tsx` | Error message + underlined retry link, `role="alert"` |
| `client/src/components/InlineError.test.tsx` | Unit tests for InlineError |
| `client/src/components/EmptyState.tsx` | Minimal empty-list placeholder |
| `client/src/components/EmptyState.test.tsx` | Unit tests for EmptyState |
| `client/src/components/SkeletonLoader.tsx` | 3 pulse-animated placeholder cards |
| `client/src/components/SkeletonLoader.test.tsx` | Unit tests for SkeletonLoader |

### Files to Modify

| File | Changes |
|------|---------|
| `client/src/App.tsx` | Destructure `isLoading`, `error`, `refetch` from useTodos; add 100ms elapsed timer; conditional rendering for EmptyState, skeleton, InlineError |
| `client/src/components/TaskList.tsx` | Add `showSkeleton` prop; render SkeletonLoader when true |
| `client/src/components/TaskList.test.tsx` | Add skeleton rendering tests |
| `client/src/App.test.tsx` | Add integration tests for all states |

### DO NOT Create or Modify

- **No server changes** — this is frontend-only
- **No new hooks** — `useTodos` already exposes `isLoading`, `error`, `refetch`
- **No API layer changes** — `todoApi.ts` stays as-is (error message improvements are deferred)
- **No `tailwind.config.js`** — Tailwind v4 uses CSS-first config via `@theme` in `index.css`
- **No new color tokens** — `warm-error` (`#b45309`) already defined in `index.css`
- **No global error boundary** — errors are inline per-component, not page-level
- **No toast/snackbar library** — use the custom InlineError component only
- **No retry logic in hooks** — Story 3.2 handles resilient error handling; Story 3.1 builds the UI components only

### Existing Hooks to Use (Already Implemented)

**`client/src/hooks/useTodos.ts`**:
```typescript
// Returns: { data: Todo[], isLoading: boolean, error: Error | null, refetch: () => Promise<...> }
const { data: todos = [], isLoading, error, refetch } = useTodos()
```

**`client/src/hooks/useCreateTodo.ts`**:
```typescript
// Returns: { mutate, error, reset, ... }
const createTodo = useCreateTodo()
// createTodo.error — non-null when last create failed
// createTodo.reset() — clears error state
```

### Visual Specifications

**InlineError Component:**
- Text: `text-warm-error text-sm` (`#b45309`, 0.875rem)
- Retry link: `<button className="underline">retry</button>`
- Container: `role="alert"` for screen reader auto-announcement
- Fade transition: `transition-opacity duration-100` (opacity 0 -> 1 on mount, 1 -> 0 on dismiss)
- Retry link focus: `focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2`
- Position: rendered below the action that failed (e.g., below TaskInput for load/create errors)
- Calm language pattern: "Couldn't load tasks — retry", "Couldn't add task — retry"

**EmptyState Component:**
- Minimal centered area below TaskInput
- No text, no icons, no illustrations — TaskInput placeholder ("What needs to be done?") is the sole instruction
- Optional: a `py-8` spacer so the page doesn't feel broken-empty

**SkeletonLoader Component:**
- 3 `<li>` elements in a `<ul>` matching TaskList structure
- Each skeleton item: `bg-warm-surface border border-warm-border rounded-lg px-4 py-4 min-h-14 animate-pulse`
- Renders inside TaskList's `<ul>` so there is zero layout shift when real items arrive
- Container: `aria-label="Loading tasks"` for accessibility

**100ms Skeleton Threshold:**
```tsx
// In App.tsx:
const [showSkeleton, setShowSkeleton] = useState(false)

useEffect(() => {
  if (!isLoading) {
    setShowSkeleton(false)
    return
  }
  const timer = setTimeout(() => setShowSkeleton(true), 100)
  return () => clearTimeout(timer)
}, [isLoading])
```

### Current App.tsx Rendering Logic (Before Changes)

```tsx
// Current: always renders TaskList unconditionally
<TaskInput onAdd={handleAdd} />
<TaskList todos={todos} onToggle={handleToggle} onDelete={handleDelete} pendingToggleId={...} />
```

### Target App.tsx Rendering Logic (After Changes)

```tsx
<TaskInput onAdd={handleAdd} />
{createTodo.error && (
  <InlineError message="Couldn't add task" onRetry={() => { createTodo.reset(); /* re-attempt last text */ }} />
)}
{error && (
  <InlineError message="Couldn't load tasks" onRetry={() => refetch()} />
)}
{!isLoading && !error && todos.length === 0 && <EmptyState />}
<TaskList
  todos={todos}
  onToggle={handleToggle}
  onDelete={handleDelete}
  pendingToggleId={...}
  showSkeleton={showSkeleton && todos.length === 0}
/>
```

### Accessibility Requirements

- InlineError: `role="alert"` triggers automatic screen reader announcement on mount
- InlineError retry: `<button>` element, keyboard-focusable, activates on Enter/Space
- SkeletonLoader: `aria-label="Loading tasks"` on container; skeleton items are decorative
- EmptyState: no special ARIA — inherits from surrounding `<main>` and TaskInput
- All transitions respect `prefers-reduced-motion` (already in `index.css`: `transition-duration: 0ms !important`)

### Testing Standards

- Framework: Vitest + React Testing Library + @testing-library/user-event
- Tests co-located: `[Component].test.tsx` beside `[Component].tsx`
- Use `screen.getByRole()`, `screen.getByLabelText()`, `screen.getByText()` for semantic queries
- Use `userEvent.setup()` for interactions, `waitFor()` for async assertions
- Mock callbacks with `vi.fn()`, assert with `toHaveBeenCalledWith()`
- App.test.tsx wraps renders in `QueryClientProvider` with test `QueryClient` (retry: false)

### Deferred Work Context (Items NOT to address in this story)

These are known issues tracked in `deferred-work.md` — do NOT fix them:
- API layer discards server error details (generic Error messages) — Story 3.2 scope
- QueryClient has no custom defaults (retry, staleTime) — Story 3.2 scope
- Fetch calls lack AbortSignal/timeout — Story 3.2 scope
- Optimistic rollback stores `undefined` on cache miss — tech debt, not this story
- `VITE_API_URL` undefined guard — Story 3.2 scope

### Project Structure Notes

- All changes within `client/src/` — frontend only
- New components follow established pattern: PascalCase files, co-located tests
- Tailwind v4 CSS-first theming — all required color tokens already exist in `index.css` `@theme` block
- No new dependencies required

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 3, Story 3.1]
- [Source: _bmad-output/planning-artifacts/architecture.md#Component Strategy, Error Handling]
- [Source: _bmad-output/planning-artifacts/ux.md#InlineError, EmptyState, Loading Skeleton]
- [Source: _bmad-output/planning-artifacts/prd.md#FR11, FR12, FR13, FR16, FR17]
- [Source: _bmad-output/implementation-artifacts/2-2-task-completion-deletion-ui.md]
- [Source: client/src/hooks/useTodos.ts — provides isLoading, error, refetch]
- [Source: client/src/index.css — warm-error token, prefers-reduced-motion rule]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

No issues encountered during implementation.

### Completion Notes List

- Task 1: Created InlineError component with `role="alert"`, error text in `text-warm-error text-sm`, underlined retry button with focus ring. 6 unit tests.
- Task 2: Created EmptyState component as minimal `py-8` spacer div with no interactive elements. 3 unit tests.
- Task 3: Created SkeletonLoader rendering 3 pulse-animated `<li>` elements matching TaskItem dimensions. 4 unit tests.
- Task 4: Implemented 100ms skeleton delay in App.tsx using `useState` + `useEffect` with `setTimeout`. Resets when loading completes.
- Task 5: Wired conditional rendering in App.tsx: EmptyState when empty+idle, InlineError on fetch/create errors with retry, skeleton passed to TaskList.
- Task 6: Updated TaskList with `showSkeleton` prop and dynamic `aria-label` ("Loading tasks" vs "Task list"). 2 new tests.
- Task 7: Rewrote App.test.tsx with 8 integration tests covering empty state, skeleton threshold, error display, and data rendering. Uses fake timers for skeleton delay testing.

### Change Log

- 2026-04-03: Implemented Story 3.1 — Empty State, Loading Skeleton & Error Display. Created 3 new components (InlineError, EmptyState, SkeletonLoader), wired conditional rendering in App.tsx with 100ms skeleton delay, and wrote 50 total tests (all passing, zero regressions).

### File List

- client/src/components/InlineError.tsx (NEW)
- client/src/components/InlineError.test.tsx (NEW)
- client/src/components/EmptyState.tsx (NEW)
- client/src/components/EmptyState.test.tsx (NEW)
- client/src/components/SkeletonLoader.tsx (NEW)
- client/src/components/SkeletonLoader.test.tsx (NEW)
- client/src/App.tsx (MODIFIED)
- client/src/App.test.tsx (MODIFIED)
- client/src/components/TaskList.tsx (MODIFIED)
- client/src/components/TaskList.test.tsx (MODIFIED)
