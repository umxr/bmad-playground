# Story 3.3: Responsive Polish, Accessibility & Touch Optimization

Status: done

## Story

As a **user**,
I want the app to work beautifully on any device with keyboard, screen reader, and touch support,
so that the experience is fast and accessible regardless of how I interact with it.

## Acceptance Criteria

1. **Given** the app is loaded on desktop (viewport >= 640px)
   **When** the layout is examined
   **Then** content is centered with `max-width: 640px` and 24px horizontal padding
   **And** delete buttons are hidden by default and revealed on task card hover
   **And** the TaskInput is auto-focused

2. **Given** the app is loaded on mobile (viewport < 640px)
   **When** the layout is examined
   **Then** content fills available width with 16px horizontal padding
   **And** delete buttons are always visible
   **And** the TaskInput is NOT auto-focused
   **And** `touch-action: manipulation` is applied to eliminate the 300ms tap delay

3. **Given** all interactive elements (checkbox, delete button, retry link)
   **When** their touch targets are measured on mobile
   **Then** each meets the 44x44px minimum touch target size
   **And** there is at least 8px gap between adjacent interactive elements

4. **Given** the app is navigated via keyboard only
   **When** Tab is pressed
   **Then** focus moves through: input -> first task checkbox -> first task delete -> next task checkbox -> next task delete -> and so on
   **And** visible focus rings in accent color (`#92400e`) appear on each focused element
   **And** there are no keyboard traps — Tab always moves forward, Shift+Tab always moves back

5. **Given** a checkbox is focused via keyboard
   **When** Space is pressed
   **Then** the task completion state toggles (same behavior as click)

6. **Given** a delete button is focused via keyboard
   **When** Enter or Space is pressed
   **Then** the task is deleted (same behavior as click)

7. **Given** the app is used with a screen reader
   **When** the task list is navigated
   **Then** the input has `aria-label="Add a new task"`
   **And** each checkbox has `role="checkbox"` and `aria-checked` reflecting the current state
   **And** each delete button has `aria-label="Delete task: {task text}"`
   **And** the list container has `aria-label="Task list"`
   **And** error messages with `role="alert"` are announced automatically

8. **Given** the user has enabled `prefers-reduced-motion` in their OS settings
   **When** any state transition occurs (add, complete, delete, error)
   **Then** all transitions are disabled (`transition-duration: 0ms`)
   **And** state changes are still applied — only the animation is removed

## Tasks / Subtasks

- [x] Task 1: Add `touch-action: manipulation` globally (AC: #2)
  - [x] 1.1 In `client/src/index.css`, add `touch-action: manipulation` to all interactive elements (`button, [role="checkbox"], input, a`) to eliminate the 300ms tap delay on mobile
  - [x] 1.2 Verify this does not interfere with scroll behavior on the task list

- [x] Task 2: Fix delete button keyboard discoverability on desktop (AC: #4, #6)
  - [x] 2.1 In `TaskItem.tsx`, the delete button uses `sm:opacity-0 sm:group-hover:opacity-100` which hides it from sighted keyboard users on desktop — they can't see it exists until they tab to it
  - [x] 2.2 Add `sm:group-focus-within:opacity-100` to the delete button so it becomes visible when ANY element in the task row has focus (keyboard users tabbing through checkbox will see the delete button appear)
  - [x] 2.3 Keep existing `sm:focus-visible:opacity-100` on the delete button itself as fallback

- [x] Task 3: Fix `isDeleting` state not resetting on delete failure (AC: #4, deferred from 3-2)
  - [x] 3.1 In `TaskItem.tsx`, the `isDeleting` state is set to `true` when delete is clicked but never reset to `false` on failure — the todo reappears (cache reverted) but the component stays at `opacity: 0` with a disabled delete button
  - [x] 3.2 Add an `onDeleteError` callback prop (or use an effect watching `isDeleting` + the todo still being present) to reset `isDeleting` to `false` when the optimistic delete is reverted
  - [x] 3.3 Approach: Accept a `deleteError` prop (boolean or from `taskErrors` map) — when `isDeleting` is true AND `deleteError` becomes true, reset `isDeleting` to false
  - [x] 3.4 Wire from `App.tsx`: pass error state info so TaskItem can detect revert

- [x] Task 4: Fix inline style transitions to respect `prefers-reduced-motion` (AC: #8)
  - [x] 4.1 In `TaskItem.tsx`, the delete fade-out uses inline `style={{ transition: 'opacity 100ms' }}` which bypasses the `prefers-reduced-motion` media query in `index.css` (the `!important` rule targets CSS classes/properties, but inline styles have higher specificity for the value itself — the `0ms !important` in the media query DOES override inline `transition-duration`, but using a Tailwind class is more consistent and maintainable)
  - [x] 4.2 Replace inline transition style with Tailwind class `transition-opacity duration-100` — this is already respected by the `prefers-reduced-motion` media query in `index.css`
  - [x] 4.3 Control opacity via Tailwind class toggle (`opacity-0` when `isDeleting`) instead of inline `style={{ opacity: 0 }}`

- [x] Task 5: Fix `transition-all` to target specific properties (AC: #8)
  - [x] 5.1 In `TaskItem.tsx`, change `transition-all duration-150` on the task text span to `transition-[opacity,text-decoration-color] duration-150` — `transition-all` transitions every animatable property (width, height, padding, etc.) which is wasteful and can cause unexpected visual artifacts
  - [x] 5.2 The spec says "150ms CSS transition" for opacity + strikethrough on completion — only those properties should transition

- [x] Task 6: Add `:active` tap feedback on interactive elements (AC: #2, #3)
  - [x] 6.1 Add `active:scale-95` or `active:opacity-80` to checkbox button in `TaskItem.tsx` for visual touch feedback
  - [x] 6.2 Add same active state to delete button in `TaskItem.tsx`
  - [x] 6.3 Add same active state to retry button in `InlineError.tsx`
  - [x] 6.4 These active states should be subtle — the UX spec says "brief visual feedback (slight opacity change or background shift)"

- [x] Task 7: Fix InlineError retry button touch target size (AC: #3)
  - [x] 7.1 In `InlineError.tsx`, the retry button is a small text link with no minimum size — it doesn't meet the 44x44px touch target requirement
  - [x] 7.2 Add `min-h-[44px] min-w-[44px]` and appropriate padding to the retry button so it meets the minimum touch target while keeping the visual appearance of a text link
  - [x] 7.3 Use `inline-flex items-center` to center the text within the larger touch target

- [x] Task 8: Write/update tests (AC: #1-#8)
  - [x] 8.1 In `TaskItem.test.tsx`: test that delete button has `group-focus-within` visibility class (or verify it becomes visible when checkbox is focused)
  - [x] 8.2 In `TaskItem.test.tsx`: test that `isDeleting` resets when `deleteError` prop is true (if approach uses prop)
  - [x] 8.3 In `TaskItem.test.tsx`: test that inline transition styles are NOT used (no `style` attribute with `transition` or `opacity`)
  - [x] 8.4 In `InlineError.test.tsx`: test that retry button has minimum 44px touch target classes
  - [x] 8.5 In `App.test.tsx`: test keyboard tab order — render 2 tasks and verify focus moves: input -> checkbox1 -> delete1 -> checkbox2 -> delete2 using `userEvent.tab()`
  - [x] 8.6 Confirm all existing tests still pass with zero regressions (69/69 pass, 9 new)

## Dev Notes

### What's Already Implemented (DO NOT redo)

The codebase already has extensive responsive and accessibility support from previous stories. **Do not recreate or duplicate any of this:**

| Feature | Status | Location |
|---------|--------|----------|
| `max-w-[640px] mx-auto` centered layout | Done | `App.tsx` |
| `px-4 sm:px-6` responsive padding (16px/24px) | Done | `App.tsx` |
| Delete button `sm:opacity-0 sm:group-hover:opacity-100` | Done | `TaskItem.tsx` |
| Auto-focus desktop only via `matchMedia('(min-width: 640px)')` | Done | `TaskInput.tsx` |
| 44x44px touch targets on checkbox + delete (`min-w-[44px] min-h-[44px]`) | Done | `TaskItem.tsx` |
| 8px gap between task items (`gap-2`) | Done | `TaskList.tsx` |
| `aria-label="Add a new task"` on input | Done | `TaskInput.tsx` |
| `role="checkbox"` + `aria-checked` on toggles | Done | `TaskItem.tsx` |
| `aria-label="Delete task: {text}"` on delete buttons | Done | `TaskItem.tsx` |
| `role="list"` + `aria-label="Task list"` on list | Done | `TaskList.tsx` |
| `role="alert"` on InlineError | Done | `InlineError.tsx` |
| Focus rings `focus-visible:ring-2 focus-visible:ring-warm-accent focus-visible:ring-offset-2` | Done | All buttons |
| `prefers-reduced-motion` disabling transitions + animations | Done | `index.css` |
| Keyboard Space/Enter activation on buttons | Done | Native `<button>` behavior |

### What This Story Actually Changes

This story is a **polish pass** — fixing specific gaps and deferred issues, not a ground-up rebuild. The changes are surgical:

1. **`touch-action: manipulation`** — The one missing mobile optimization
2. **Delete button keyboard discoverability** — Desktop keyboard users can't see the delete button exists (deferred from story 2-2 review)
3. **`isDeleting` state not resetting** — Broken UI after failed delete (deferred from story 3-2 review)
4. **Inline style → Tailwind class** — Consistency with `prefers-reduced-motion`
5. **`transition-all` → specific properties** — Performance and correctness (deferred from story 2-2 review)
6. **Active state feedback** — Touch tap feedback per UX spec
7. **InlineError retry button sizing** — Touch target compliance

### Architecture: `isDeleting` Reset Fix (Task 3)

**The problem:** In `TaskItem.tsx`, clicking delete sets `isDeleting = true`, which triggers a fade-out animation (`opacity: 0`). The optimistic delete removes the todo from the cache. If the delete API call fails, TanStack Query reverts the cache (todo reappears), but the `TaskItem` component remounts with `isDeleting` still in its initial state... EXCEPT the component doesn't actually remount — React reuses the component because the key (todo.id) matches. So `isDeleting` remains `true` from the previous render, and the todo is stuck invisible with a disabled delete button.

**The fix — use `taskErrors` prop to detect revert:**

```tsx
// TaskItem.tsx — detect delete failure and reset
const [isDeleting, setIsDeleting] = useState(false)

useEffect(() => {
  if (isDeleting && deleteError) {
    setIsDeleting(false)
  }
}, [isDeleting, deleteError])
```

Pass `deleteError` as a boolean prop from `TaskList.tsx` by checking `taskErrors.get(todo.id)?.type === 'delete'` (the `taskErrors` map already carries error type info from story 3-2).

**Why this approach:**
- The `taskErrors` map already exists and flows from `App.tsx` → `TaskList.tsx`
- TaskList already checks `taskErrors.has(todo.id)` for rendering InlineError
- Adding a boolean prop to TaskItem is minimal — no new state management
- Follows the existing "props-down" pattern from the architecture doc

### Files to Modify

| File | Changes |
|------|---------|
| `client/src/index.css` | Add `touch-action: manipulation` rule for interactive elements |
| `client/src/components/TaskItem.tsx` | Fix delete button keyboard visibility (`group-focus-within`), fix `isDeleting` reset, replace inline styles with Tailwind classes, narrow `transition-all`, add `:active` feedback |
| `client/src/components/InlineError.tsx` | Add minimum touch target on retry button, add `:active` feedback |
| `client/src/components/TaskList.tsx` | Pass `deleteError` boolean to TaskItem (derived from existing `taskErrors` prop) |
| `client/src/components/TaskItem.test.tsx` | Tests for keyboard visibility, isDeleting reset, no inline styles |
| `client/src/components/InlineError.test.tsx` | Test for retry button touch target |

### DO NOT Create or Modify

- **No new components** — all changes are to existing files
- **No new hooks** — no state management changes beyond `isDeleting` reset
- **No server changes** — this is entirely frontend
- **No changes to App.tsx** — `taskErrors` map already has the type info needed; TaskList/TaskItem consume it
- **No changes to hooks/** — mutation hooks are unchanged
- **No changes to todoApi.ts** — API layer is unchanged
- **No layout restructuring** — the responsive layout is already correct
- **No aria attribute additions** — all required aria attributes already exist
- **No focus ring changes** — focus rings are already correctly implemented

### Existing Code Patterns to Follow

**Tailwind responsive pattern (mobile-first):**
```tsx
// Base = mobile, sm: = desktop enhancement
className="px-4 sm:px-6"           // 16px mobile, 24px desktop
className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100"  // visible mobile, hover-reveal desktop
```

**TaskItem structure (current):**
```tsx
<li className="group ...">
  <button role="checkbox" aria-checked={todo.completed} ...>  {/* toggle */}
  <span className="transition-all duration-150 ...">          {/* task text */}
  <button aria-label={`Delete task: ${todo.text}`} ...>        {/* delete */}
</li>
```

**TaskErrors map shape (from story 3-2 in App.tsx):**
```tsx
taskErrors: Map<string, { type: 'toggle' | 'delete'; message: string; retry: () => void }>
```

The `type` field distinguishes toggle vs delete errors — use this to pass `deleteError` to TaskItem.

**Testing patterns:**
- Framework: Vitest + React Testing Library + @testing-library/user-event
- Co-located tests: `[Component].test.tsx` beside `[Component].tsx`
- Semantic queries: `screen.getByRole()`, `screen.getByText()`
- Class assertions: check `className` or use `toHaveClass()` from jest-dom

### Previous Story Intelligence (3-2)

**Key learnings:**
- Per-task error tracking via `taskErrors` Map in `App.tsx` is the established pattern — story 3-2 moved toggle/delete errors from global to per-task display
- `taskErrors` entries have a `type` field ('toggle' | 'delete') that can distinguish error types — use this for the `isDeleting` reset
- All mutation hooks use `retry: 0` — mutations rely on user-initiated retry via InlineError
- InlineError component API: `<InlineError message="..." onRetry={() => ...} />`
- `prefers-reduced-motion` in `index.css` uses `!important` to override both `transition-duration` and `animation-duration`

**Deferred items now in scope:**
- Delete button invisible to keyboard users on desktop — Task 2 [from story 2-2 review]
- `transition-all` broader than spec intent — Task 5 [from story 2-2 review]
- TaskItem `isDeleting` state never resets on delete failure — Task 3 [from story 3-2 review]

**Deferred items NOT in scope:**
- `aria-label` with quoted text confusing screen readers — edge case, low priority, no simple fix without changing the label text entirely
- InlineError retry buttons have no unique accessible label — low priority, each InlineError is positioned contextually below its trigger
- "tap to" text missing from error messages — pre-existing InlineError design choice, `onRetry` renders a button not inline text
- `pendingToggleId` only tracks one concurrent toggle — architectural limitation, not a polish issue
- `VITE_API_URL` trailing slash double-slash — URL handling, not accessibility
- `crypto.randomUUID()` non-secure context — browser compat, not accessibility

### Git Intelligence

Recent commits show story 3-2 was just completed, modifying:
- `App.tsx` — per-task error state with `taskErrors` Map
- `TaskList.tsx` — accepts `taskErrors` prop, renders per-task InlineError
- `TaskItem.tsx` — unchanged in 3-2 (still has inline styles and `transition-all` from story 2-2)
- `InlineError.tsx` — unchanged since story 3-1

The last commit (`a831ed2`) added a setup script. The story 3-2 changes are uncommitted (staged/modified).

### Testing Standards

- Framework: Vitest + React Testing Library + @testing-library/user-event
- Tests co-located: `[Component].test.tsx` beside `[Component].tsx`
- Use `screen.getByRole()`, `screen.getByText()` for semantic queries
- Use `userEvent.setup()` for interactions
- Current test count: 60 tests passing (from story 3-2)
- Target: all 60 existing tests still pass + new tests for this story

### Project Structure Notes

- All changes within `client/src/` — frontend only
- No new files created — all modifications to existing files
- Follows established pattern: PascalCase components, camelCase hooks/utils, co-located tests
- Tailwind v4 CSS-first theming — custom tokens defined in `index.css` `@theme` block, no `tailwind.config.js`

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 3, Story 3.3]
- [Source: _bmad-output/planning-artifacts/architecture.md#Responsive Adaptation, Accessibility]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Responsive Design & Accessibility]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#Touch/Click Target Patterns]
- [Source: _bmad-output/planning-artifacts/ux-design-specification.md#State Transition Patterns]
- [Source: _bmad-output/planning-artifacts/prd.md#UX-DR8 through UX-DR12]
- [Source: _bmad-output/implementation-artifacts/3-2-resilient-error-handling-network-recovery.md — Review Findings, Dev Notes]
- [Source: _bmad-output/implementation-artifacts/deferred-work.md — Story 2-2, 3-1, 3-2 deferred items]
- [Source: client/src/components/TaskItem.tsx — current implementation with inline styles]
- [Source: client/src/components/InlineError.tsx — retry button without touch target sizing]
- [Source: client/src/index.css — prefers-reduced-motion media query]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (1M context)

### Debug Log References

No issues encountered during implementation.

### Completion Notes List

- Task 1: Added `touch-action: manipulation` CSS rule targeting `button, [role="checkbox"], input, a` in `index.css` to eliminate 300ms tap delay on mobile.
- Task 2: Added `sm:group-focus-within:opacity-100` to delete button in `TaskItem.tsx` so keyboard users can see the delete button when any element in the task row is focused.
- Task 3: Fixed `isDeleting` state not resetting on delete failure. Added `deleteError` boolean prop to `TaskItem` and a `useEffect` that resets `isDeleting` when `deleteError` is true. Wired from `TaskList` using existing `taskErrors` map.
- Task 4: Replaced inline `style={{ opacity: 0, transition: 'opacity 100ms' }}` with Tailwind classes `opacity-0` + `transition-[border-color,opacity] duration-150`. Now properly respects `prefers-reduced-motion`.
- Task 5: Changed `transition-all duration-150` to `transition-[opacity,text-decoration-color] duration-150` on task text span — only transitioning the properties that actually change on completion.
- Task 6: Added `active:opacity-80` to checkbox and delete buttons in `TaskItem.tsx`, and `active:opacity-70` to retry button in `InlineError.tsx` for touch tap feedback.
- Task 7: Added `min-h-[44px] min-w-[44px] inline-flex items-center` to InlineError retry button to meet 44x44px touch target requirement.
- Task 8: Added 9 new tests (69 total, up from 60): keyboard discoverability, isDeleting reset, no inline styles, specific transitions, active states, touch targets, and keyboard tab order. Zero regressions.

### Change Log

- 2026-04-03: Implemented Story 3.3 — Responsive Polish, Accessibility & Touch Optimization. Added touch-action:manipulation, fixed delete button keyboard discoverability, fixed isDeleting state reset bug, replaced inline styles with Tailwind classes, narrowed transition-all, added active tap feedback, fixed InlineError touch target sizing. 69 tests passing (9 new), zero regressions.

### Review Findings

- [x] [Review][Decision] **Scope violation: Story 3-2 work bundled in diff** — Accepted as-is; story 3-2 and 3-3 were implemented together.
- [x] [Review][Decision→Patch] **`deleteError` prop not filtered by error type** — Fixed: added `type: 'toggle' | 'delete'` to `TaskError`, filtered with `taskError?.type === 'delete'` in TaskList. [client/src/App.tsx, client/src/components/TaskList.tsx]
- [x] [Review][Decision→Patch] **Retry path doesn't set isDeleting / silent retry failures** — Fixed: retry closures now call `handleToggle`/`handleDelete` instead of bare `mutate`, ensuring `onError` is attached on retry and optimistic delete handles visibility. [client/src/App.tsx]
- [x] [Review][Patch] **Invalid HTML: `<div role="none">` as direct child of `<ul>`** — Fixed: changed to `<li role="none">`. [client/src/components/TaskList.tsx]
- [x] [Review][Patch] **Silent retry failures: retry mutate calls have no `onError`** — Fixed: merged with D3 above; retries now route through handlers with full `onError`. [client/src/App.tsx]
- [x] [Review][Patch] **Dead test variables `callCount` and `patchCount`** — Fixed: removed. [client/src/App.test.tsx]
- [x] [Review][Patch] **Unnecessary re-renders: `clearTaskError` creates new Map when key doesn't exist** — Fixed: added `prev.has(id)` guard. [client/src/App.tsx]
- [x] [Review][Defer] Stale retry closure captures original `completed` value — guarded by `clearTaskError` at start of `handleToggle`, low risk [client/src/App.tsx:56-57] — deferred, pre-existing
- [x] [Review][Defer] `pendingToggleId` only tracks single concurrent mutation — pre-existing, acknowledged in deferred-work.md [client/src/App.tsx:103]  — deferred, pre-existing
- [x] [Review][Defer] `fetchWithTimeout` calls fetch on already-aborted signal — cosmetic, story 3-2 scope [client/src/api/todoApi.ts:18-21] — deferred, pre-existing
- [x] [Review][Defer] Module-level throw in todoApi.ts crashes app if `VITE_API_URL` missing — story 3-2 scope, deliberate fail-fast design [client/src/api/todoApi.ts:4-6] — deferred, pre-existing
- [x] [Review][Defer] Orphaned `taskErrors` for deleted todos persist in memory — no cleanup when todo disappears from list, story 3-2 scope [client/src/App.tsx:23] — deferred, pre-existing
- [x] [Review][Defer] Rapid toggle-then-delete on same task overwrites first error — Map uses `todo.id` as key, only one error per task [client/src/App.tsx:51-80] — deferred, pre-existing
- [x] [Review][Defer] `handleResponse` throws SyntaxError on non-JSON success body — low probability, story 3-2 scope [client/src/api/todoApi.ts:43] — deferred, pre-existing
- [x] [Review][Defer] InlineError fade-out setTimeout not cleaned up on unmount — React 18+ tolerant, low impact [client/src/components/InlineError.tsx:16-18] — deferred, pre-existing

### File List

- client/src/index.css (MODIFIED)
- client/src/components/TaskItem.tsx (MODIFIED)
- client/src/components/InlineError.tsx (MODIFIED)
- client/src/components/TaskList.tsx (MODIFIED)
- client/src/components/TaskItem.test.tsx (MODIFIED)
- client/src/components/InlineError.test.tsx (MODIFIED)
- client/src/App.test.tsx (MODIFIED)
