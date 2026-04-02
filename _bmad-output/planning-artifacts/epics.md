---
stepsCompleted:
  - 'step-01-validate-prerequisites'
  - 'step-02-design-epics'
  - 'step-03-create-stories'
  - 'step-04-final-validation'
status: 'complete'
completedAt: '2026-03-28'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
---

# bmad-playground - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for bmad-playground, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

- FR1: User can create a new todo item by entering text and pressing enter
- FR2: User can view all todo items in a single list
- FR3: User can mark a todo item as complete
- FR4: User can mark a completed todo item as active again
- FR5: User can delete a todo item
- FR6: User can see a clear visual distinction between active and completed tasks
- FR7: System persists all todo items across browser sessions
- FR8: System retrieves and displays all existing todos on page load
- FR9: System maintains todo state (active/completed) across sessions
- FR10: Each todo item stores a text description, completion status, and creation timestamp
- FR11: System displays an empty state when no todos exist
- FR12: System displays a loading state while fetching data
- FR13: System displays an error state when an operation fails
- FR14: System provides immediate visual feedback when a task is created, completed, or deleted
- FR15: System gracefully handles network failures without crashing or losing the current view
- FR16: System communicates errors to the user in a clear, non-intrusive way
- FR17: System allows the user to retry failed operations
- FR18: API supports creating a new todo item
- FR19: API supports retrieving all todo items
- FR20: API supports updating a todo item's completion status
- FR21: API supports deleting a todo item
- FR22: API validates incoming data and returns appropriate error responses

### NonFunctional Requirements

- NFR1: Page load completes in under 1 second on standard broadband
- NFR2: All CRUD operations reflect in UI within 100ms
- NFR3: No perceptible layout shift during initial load or state transitions
- NFR4: Frontend bundle size stays minimal — no unnecessary dependencies
- NFR5: API responses return within 50ms under normal conditions
- NFR6: API inputs validated and sanitized to prevent injection attacks
- NFR7: No sensitive data stored (no auth, no PII beyond task text)
- NFR8: CORS configured to restrict API access to frontend origin only
- NFR9: Dependencies kept up to date to avoid known vulnerabilities
- NFR10: Zero data loss across browser refreshes, tab closures, and server restarts
- NFR11: Database transactions ensure data consistency for all write operations
- NFR12: Application recovers gracefully from transient network failures without full page reload
- NFR13: Backend process restarts do not corrupt or lose persisted data

### Additional Requirements

- Starter template specified: Frontend via `npm create vite@latest client -- --template react-ts`, Backend via `fastify generate server --lang=ts` — impacts Epic 1 Story 1
- Docker Compose setup with PostgreSQL 16 + Fastify API for local development
- Manual SQL init script (`db/init.sql`) for single-table migration — no migration tooling in MVP
- `@fastify/env` for environment variable validation (`DATABASE_URL`, `CORS_ORIGIN`, `PORT`)
- Vite `import.meta.env.VITE_API_URL` for frontend API base URL
- Standardized JSON error response format: `{ error, code, statusCode }`
- TanStack Query (React Query) for all server state with optimistic update pattern
- Native `fetch` API for data fetching — no axios
- Fastify built-in JSON Schema validation on route definitions — no additional validation library
- `@fastify/postgres` with `node-postgres` parameterized queries for SQL injection prevention
- `mapTodo.ts` utility as single translation point between DB `snake_case` and API `camelCase`
- Railway deployment: Docker container for backend, static site for frontend, managed PostgreSQL
- Pino structured JSON logging with `request-id` on every log line
- Health check endpoint: `GET /api/health`
- Co-located tests: test files beside source files, no separate `__tests__` directories
- `prefers-reduced-motion` media query must disable transitions

### UX Design Requirements

- UX-DR1: Implement warm color palette — background `#f5f0eb`, card `#fffcf9`, border `#e7e0d8`, accent amber `#92400e`, error `#b45309`, text primary `#292524`, text secondary `#a8a29e`
- UX-DR2: Build TaskInput component — always-visible text input with enter-to-submit, card-style container, auto-focus on desktop only, placeholder "What needs to be done?"
- UX-DR3: Build TaskItem component — warm card with round checkbox (left), task text (center), delete button (right, hover-revealed on desktop, always visible on mobile), completed state with strikethrough + `opacity-40`
- UX-DR4: Build TaskList component — vertical flex column with 6-8px gap, skeleton loading (2-3 pulsing placeholder cards) when fetch >100ms, delegates to EmptyState when empty
- UX-DR5: Build InlineError component — error text in `#b45309` at 0.875rem below trigger element, calm language pattern "Couldn't [action] — tap to retry", `role="alert"`, fades in/out at 100ms
- UX-DR6: Build EmptyState component — minimal centered area, no illustration, input field with placeholder is the only instruction
- UX-DR7: Implement state transitions — all visual transitions capped at 150ms CSS, task add fades in (opacity 0->1), completion transitions opacity + strikethrough, delete fades out 100ms then DOM removal
- UX-DR8: Implement responsive adaptation — mobile-first with single breakpoint at 640px (`sm:`), mobile gets 16px padding and always-visible delete buttons, desktop gets 24px padding, centered max-width 640px, and hover-revealed delete
- UX-DR9: Implement keyboard accessibility — full tab order through all interactive elements, Enter/Space to activate buttons, visible focus rings (`#92400e`), no keyboard traps
- UX-DR10: Implement screen reader support — `aria-label` on input, `role="checkbox"` + `aria-checked` on toggles, `aria-label="Delete task: {text}"` on delete buttons, `role="alert"` on errors, `aria-label="Task list"` on list
- UX-DR11: Implement touch optimization — 44x44px minimum touch targets, `touch-action: manipulation` to eliminate 300ms tap delay, `:active` visual feedback on touch devices
- UX-DR12: Implement `prefers-reduced-motion` — disable all transitions for users who opt out via `transition-duration: 0ms`

### FR Coverage Map

| FR | Epic | Description |
|---|---|---|
| FR1 | Epic 1 | Create todo via text + enter |
| FR2 | Epic 1 | View all todos in a list |
| FR7 | Epic 1 | Persist across sessions |
| FR8 | Epic 1 | Display existing todos on load |
| FR10 | Epic 1 | Store text, status, timestamp |
| FR18 | Epic 1 | API: create todo |
| FR19 | Epic 1 | API: retrieve all todos |
| FR22 | Epic 1 | API: validate input + error responses |
| FR3 | Epic 2 | Mark todo complete |
| FR4 | Epic 2 | Mark completed todo active |
| FR5 | Epic 2 | Delete todo |
| FR6 | Epic 2 | Visual distinction active vs completed |
| FR9 | Epic 2 | Maintain completion state across sessions |
| FR14 | Epic 2 | Immediate visual feedback on actions |
| FR20 | Epic 2 | API: update completion status |
| FR21 | Epic 2 | API: delete todo |
| FR11 | Epic 3 | Empty state display |
| FR12 | Epic 3 | Loading state display |
| FR13 | Epic 3 | Error state display |
| FR15 | Epic 3 | Graceful network failure handling |
| FR16 | Epic 3 | Clear, non-intrusive error messages |
| FR17 | Epic 3 | Retry failed operations |

## Epic List

### Epic 1: Task Capture & Viewing
The user can add tasks and see them in a persistent list. This is the foundational "add and scan" loop — the first half of every session. Includes project setup since no user value exists without infrastructure.
**FRs covered:** FR1, FR2, FR7, FR8, FR10, FR18, FR19, FR22

### Epic 2: Task Completion & Deletion
The user can manage tasks through their full lifecycle — complete, uncomplete, and delete — with clear visual feedback. This completes the core loop: add, scan, complete, delete.
**FRs covered:** FR3, FR4, FR5, FR6, FR9, FR14, FR20, FR21

### Epic 3: Resilience, Polish & Accessibility
The app handles every edge case gracefully — empty lists, loading delays, network failures — and works beautifully across devices and input methods.
**FRs covered:** FR11, FR12, FR13, FR15, FR16, FR17

## Epic 1: Task Capture & Viewing

The user can add tasks and see them in a persistent list. This is the foundational "add and scan" loop — the first half of every session. Includes project setup since no user value exists without infrastructure.

### Story 1.1: Project Scaffolding & Local Development Environment

As a **developer**,
I want a fully configured local development environment with both frontend and backend projects scaffolded,
So that I can begin building features immediately with a working full-stack setup.

**Acceptance Criteria:**

**Given** a clean project directory
**When** the frontend is initialized with `npm create vite@latest client -- --template react-ts`
**Then** the `client/` directory contains a working Vite + React + TypeScript project
**And** Tailwind CSS v4 is configured via `@tailwindcss/vite` plugin with `@import "tailwindcss"` in `index.css`
**And** TanStack Query is installed and `QueryClientProvider` wraps the app in `main.tsx`
**And** Vitest and React Testing Library are configured for testing

**Given** a clean project directory
**When** the backend is initialized with `fastify generate server --lang=ts`
**Then** the `server/` directory contains a working Fastify + TypeScript project
**And** `@fastify/postgres`, `@fastify/cors`, `@fastify/env` plugins are installed and registered
**And** the standardized error handler plugin is created at `src/plugins/errorHandler.ts`
**And** environment validation requires `DATABASE_URL`, `CORS_ORIGIN`, and `PORT`

**Given** both projects are scaffolded
**When** `docker compose up` is run from the project root
**Then** a PostgreSQL 16 container starts and the `db/init.sql` script executes
**And** the `todos` table is created with columns: `id` (UUID, PK, default `gen_random_uuid()`), `text` (VARCHAR, NOT NULL), `completed` (BOOLEAN, default false), `created_at` (TIMESTAMPTZ, default now())
**And** `.env.example` files exist at root, `client/`, and `server/` with documented variables

**Given** Docker is running with PostgreSQL
**When** `npm run dev` is run in the server directory
**Then** the Fastify server starts, connects to PostgreSQL, and the health check at `GET /api/health` returns 200

**Given** the backend is running
**When** `npm run dev` is run in the client directory
**Then** the Vite dev server starts with HMR and the app renders in the browser

### Story 1.2: Create & Retrieve Todos API

As a **user**,
I want the backend to support creating and retrieving todos,
So that my tasks are stored reliably and available whenever I need them.

**Acceptance Criteria:**

**Given** the Fastify server is running with PostgreSQL connected
**When** a POST request is sent to `/api/todos` with body `{ "text": "Buy groceries" }`
**Then** a new todo is created in the database with a server-generated UUID, `completed: false`, and `created_at` timestamp
**And** the response is `201` with the created todo in camelCase JSON: `{ id, text, completed, createdAt }`

**Given** the Fastify server is running
**When** a POST request is sent to `/api/todos` with an empty body or `{ "text": "" }`
**Then** the response is `400` with the standardized error format: `{ error: "...", code: "VALIDATION_ERROR", statusCode: 400 }`

**Given** the Fastify server is running
**When** a POST request is sent to `/api/todos` with `{ "text": "   " }` (whitespace only)
**Then** the response is `400` with a validation error

**Given** todos exist in the database
**When** a GET request is sent to `/api/todos`
**Then** the response is `200` with an array of all todos in camelCase JSON
**And** each todo includes `id`, `text`, `completed`, and `createdAt` fields
**And** the `created_at` database column is mapped to `createdAt` in the response via `mapTodo.ts`

**Given** no todos exist in the database
**When** a GET request is sent to `/api/todos`
**Then** the response is `200` with an empty array `[]`

**Given** route definitions exist for POST and GET `/api/todos`
**When** the JSON Schema definitions are reviewed in `routes/todos/schemas.ts`
**Then** request body validation is defined for POST (requires `text` as non-empty string)
**And** response schemas are defined for both endpoints
**And** all SQL queries use parameterized placeholders (`$1`) — no string interpolation

### Story 1.3: Task Capture & List Display UI

As a **user**,
I want to type a task and hit enter to add it, and see all my tasks in a list,
So that I can quickly capture what's on my mind and see everything I need to do.

**Acceptance Criteria:**

**Given** the app is loaded on desktop
**When** the page renders
**Then** the TaskInput component is displayed with placeholder text "What needs to be done?"
**And** the input is auto-focused
**And** the warm color palette is applied: page background `#f5f0eb`, card background `#fffcf9`, border `#e7e0d8`, text `#292524`
**And** the layout is centered with max-width 640px

**Given** the app is loaded on mobile (viewport < 640px)
**When** the page renders
**Then** the input is NOT auto-focused (to avoid keyboard popup)
**And** the layout fills the available width with 16px horizontal padding

**Given** the input field is focused
**When** the user types "Fix login bug" and presses Enter
**Then** the task appears in the TaskList immediately (optimistic update via `useCreateTodo` hook)
**And** the input field clears and remains focused for the next task
**And** the task is persisted to the backend via POST `/api/todos`

**Given** the input field is focused
**When** the user presses Enter with empty or whitespace-only text
**Then** nothing happens — no API call, no error, silent ignore

**Given** todos exist in the database
**When** the app loads
**Then** all existing todos are fetched via `useTodos` hook (GET `/api/todos`) and displayed in the TaskList
**And** each task is rendered as a TaskItem showing the task text in a warm card container

**Given** the `todoApi.ts` module exists
**When** it is reviewed
**Then** it contains typed fetch functions for create and retrieve operations using native `fetch`
**And** the API base URL is configured via `import.meta.env.VITE_API_URL`

## Epic 2: Task Completion & Deletion

The user can manage tasks through their full lifecycle — complete, uncomplete, and delete — with clear visual feedback. This completes the core loop: add, scan, complete, delete.

### Story 2.1: Toggle Completion & Delete Todos API

As a **user**,
I want the backend to support updating and deleting todos,
So that I can mark tasks as done or remove them and have those changes persist.

**Acceptance Criteria:**

**Given** a todo exists in the database with `completed: false`
**When** a PATCH request is sent to `/api/todos/:id` with body `{ "completed": true }`
**Then** the todo's `completed` field is updated to `true` in the database
**And** the response is `200` with the updated todo in camelCase JSON

**Given** a todo exists in the database with `completed: true`
**When** a PATCH request is sent to `/api/todos/:id` with body `{ "completed": false }`
**Then** the todo's `completed` field is updated to `false` in the database
**And** the response is `200` with the updated todo in camelCase JSON

**Given** a PATCH request is sent to `/api/todos/:id` with an invalid UUID
**When** the server processes the request
**Then** the response is `400` with the standardized error format: `{ error, code, statusCode }`

**Given** a PATCH request is sent to `/api/todos/:id` for a non-existent todo
**When** the server processes the request
**Then** the response is `404` with the standardized error format

**Given** a todo exists in the database
**When** a DELETE request is sent to `/api/todos/:id`
**Then** the todo is removed from the database
**And** the response is `204` with no body

**Given** a DELETE request is sent for a non-existent todo ID
**When** the server processes the request
**Then** the response is `404` with the standardized error format

**Given** route definitions exist for PATCH and DELETE `/api/todos/:id`
**When** the JSON Schema definitions are reviewed in `routes/todos/schemas.ts`
**Then** PATCH body validation requires `completed` as a boolean
**And** the `:id` parameter is validated as a UUID format
**And** all SQL queries use parameterized placeholders (`$1`, `$2`)

### Story 2.2: Task Completion & Deletion UI

As a **user**,
I want to check off tasks, undo completions, and delete tasks with clear visual feedback,
So that I can manage my task list efficiently and always know what's active and what's done.

**Acceptance Criteria:**

**Given** an active task is displayed in the list
**When** the user clicks/taps the checkbox
**Then** the task immediately transitions to completed state (optimistic update via `useToggleTodo` hook)
**And** the checkbox fills with accent color (`#92400e`)
**And** the task text gets strikethrough and `opacity-40` with a 150ms CSS transition
**And** a PATCH request is sent to the backend to persist the change

**Given** a completed task is displayed in the list
**When** the user clicks/taps the checkbox
**Then** the task immediately transitions back to active state (optimistic update)
**And** the checkbox clears, text returns to full opacity without strikethrough
**And** a PATCH request is sent to persist the change

**Given** a task is displayed on desktop
**When** the user hovers over the task card
**Then** the border darkens to `#d6cfc7` and the delete button becomes visible

**Given** a task is displayed on mobile (viewport < 640px)
**When** the task card renders
**Then** the delete button is always visible (no hover dependency)

**Given** any task is displayed
**When** the user clicks/taps the delete button
**Then** the task fades out (`opacity 1 → 0`, 100ms transition) and is removed from the DOM
**And** the deletion is persisted to the backend via `useDeleteTodo` hook (optimistic update)
**And** remaining tasks reflow naturally to fill the gap

**Given** a task completion or deletion API call fails
**When** the error is received by the TanStack Query `onError` handler
**Then** the optimistic update is reverted (cache restored from snapshot)
**And** the task returns to its previous visual state

**Given** the TaskItem component is reviewed
**When** its structure is examined
**Then** it contains a round checkbox (left), task text (center, flex), and delete button (right)
**And** it is rendered as an `<li>` element within the TaskList `<ul>`

## Epic 3: Resilience, Polish & Accessibility

The app handles every edge case gracefully — empty lists, loading delays, network failures — and works beautifully across devices and input methods.

### Story 3.1: Empty State, Loading Skeleton & Error Display

As a **user**,
I want the app to clearly communicate when there are no tasks, when data is loading, and when something goes wrong,
So that I always understand the app's state and never face a blank or confusing screen.

**Acceptance Criteria:**

**Given** no todos exist in the database
**When** the app loads and the fetch completes
**Then** the EmptyState component is displayed
**And** the TaskInput is shown with placeholder "What needs to be done?" — the input is the only instruction
**And** no illustration, icon, or call-to-action button is rendered

**Given** the user deletes all existing todos
**When** the last todo is removed
**Then** the EmptyState component appears automatically

**Given** the app is loading todos on initial page load
**When** the API response takes longer than 100ms
**Then** 2-3 skeleton card shapes are displayed matching TaskItem dimensions
**And** the skeleton cards have a subtle pulse animation
**And** the skeleton disappears when data arrives with no layout shift

**Given** the API response returns within 100ms
**When** the data arrives
**Then** no skeleton is shown — the list renders directly

**Given** the InlineError component is built
**When** it is rendered with an error message
**Then** it displays error text in `#b45309` at 0.875rem font size
**And** it includes an underlined "retry" link
**And** it has `role="alert"` for screen reader announcement
**And** it fades in with a 100ms transition

**Given** an InlineError is displayed
**When** the user clicks "retry" and the retry succeeds
**Then** the error fades out with a 100ms transition

### Story 3.2: Resilient Error Handling & Network Recovery

As a **user**,
I want the app to handle network failures gracefully without breaking my workflow,
So that I can trust the app even when my connection is unreliable.

**Acceptance Criteria:**

**Given** a task creation fails due to a network error
**When** the `useCreateTodo` `onError` handler fires
**Then** the optimistic task is removed from the list (cache reverted)
**And** an InlineError appears below the TaskInput: "Couldn't add task — tap to retry"
**And** the rest of the app remains functional

**Given** a task completion toggle fails due to a network error
**When** the `useToggleTodo` `onError` handler fires
**Then** the task reverts to its previous visual state (cache reverted from snapshot)
**And** an InlineError appears below the affected TaskItem: "Couldn't update — tap to retry"

**Given** a task deletion fails due to a network error
**When** the `useDeleteTodo` `onError` handler fires
**Then** the task reappears in the list (cache reverted from snapshot)
**And** an InlineError appears below the affected TaskItem: "Couldn't delete — tap to retry"

**Given** the initial todo fetch fails
**When** the `useTodos` query errors
**Then** an InlineError appears: "Couldn't load tasks — tap to retry"
**And** the app does not crash or show a blank screen

**Given** any InlineError is displayed with a "retry" link
**When** the user clicks/taps "retry"
**Then** the failed operation is re-invoked
**And** on success, the error dismisses and the UI updates correctly
**And** on failure, the error message remains with retry still available

**Given** multiple operations fail
**When** errors exist on different tasks simultaneously
**Then** each error is displayed locally below its respective trigger
**And** errors do not block each other or the rest of the interface

**Given** the Fastify server is running
**When** a GET request is sent to `/api/health`
**Then** the response is `200` indicating the server and database connection are healthy

### Story 3.3: Responsive Polish, Accessibility & Touch Optimization

As a **user**,
I want the app to work beautifully on any device with keyboard, screen reader, and touch support,
So that the experience is fast and accessible regardless of how I interact with it.

**Acceptance Criteria:**

**Given** the app is loaded on desktop (viewport >= 640px)
**When** the layout is examined
**Then** content is centered with `max-width: 640px` and 24px horizontal padding
**And** delete buttons are hidden by default and revealed on task card hover
**And** the TaskInput is auto-focused

**Given** the app is loaded on mobile (viewport < 640px)
**When** the layout is examined
**Then** content fills available width with 16px horizontal padding
**And** delete buttons are always visible
**And** the TaskInput is NOT auto-focused
**And** `touch-action: manipulation` is applied to eliminate the 300ms tap delay

**Given** all interactive elements (checkbox, delete button, retry link)
**When** their touch targets are measured on mobile
**Then** each meets the 44x44px minimum touch target size
**And** there is at least 8px gap between adjacent interactive elements

**Given** the app is navigated via keyboard only
**When** Tab is pressed
**Then** focus moves through: input → first task checkbox → first task delete → next task checkbox → next task delete → and so on
**And** visible focus rings in accent color (`#92400e`) appear on each focused element
**And** there are no keyboard traps — Tab always moves forward, Shift+Tab always moves back

**Given** a checkbox is focused via keyboard
**When** Space is pressed
**Then** the task completion state toggles (same behavior as click)

**Given** a delete button is focused via keyboard
**When** Enter or Space is pressed
**Then** the task is deleted (same behavior as click)

**Given** the app is used with a screen reader
**When** the task list is navigated
**Then** the input has `aria-label="Add a new task"`
**And** each checkbox has `role="checkbox"` and `aria-checked` reflecting the current state
**And** each delete button has `aria-label="Delete task: {task text}"`
**And** the list container has `aria-label="Task list"`
**And** error messages with `role="alert"` are announced automatically

**Given** the user has enabled `prefers-reduced-motion` in their OS settings
**When** any state transition occurs (add, complete, delete, error)
**Then** all transitions are disabled (`transition-duration: 0ms`)
**And** state changes are still applied — only the animation is removed
