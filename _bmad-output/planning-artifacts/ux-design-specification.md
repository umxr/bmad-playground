---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
  - 7
  - 8
  - 9
  - 10
  - 11
  - 12
  - 13
  - 14
lastStep: 14
completedAt: '2026-03-26'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
---

# UX Design Specification - bmad-playground

**Author:** Umar
**Date:** 2026-03-25

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

A personal Todo application that treats speed and elegance as the product itself. Built for a single user who values responsiveness and visual clarity, the app strips away collaboration, onboarding, and feature bloat to deliver a task management experience that feels faster and more intentional than anything designed for mass adoption. The entire experience lives on a single screen — no navigation, no settings, no explanation needed.

### Target Users

**Primary User: Umar (Solo Developer & Daily User)**
A developer who needs a fast, frictionless way to capture, track, and complete tasks throughout the day. Highly tech-savvy, uses both desktop and mobile, and values tools that stay out of the way. The app must replace existing task management tools by being faster and simpler, not by having more features.

**Secondary User: Future Developer**
A competent developer who picks up the codebase months later. The UX must reflect the same simplicity as the code — obvious patterns, no hidden state, no "what does this button do?" moments.

### Key Design Challenges

1. **Speed as a UX promise** — Sub-100ms interactions mean the UI cannot rely on loading indicators or transition animations that mask latency. Every state change must feel instant, constraining how we handle optimistic updates, error recovery, and visual feedback.
2. **Glanceability** — Active vs. completed task status must be distinguishable at a glance, in peripheral vision. Visual hierarchy must communicate state without requiring conscious reading.
3. **Non-disruptive error handling** — Network failures must surface clearly but without breaking the user's flow. The challenge is being informative without being intrusive in a zero-friction tool.

### Design Opportunities

1. **Radical simplicity as differentiator** — A single-screen app with no navigation, settings, or onboarding allows all design energy to focus on making one screen perfect.
2. **Satisfying micro-interactions** — Task completion is the emotional payoff. A well-crafted completion transition can make the app feel rewarding without adding complexity.
3. **Native-feeling mobile web experience** — Minimal UI elements and a single-screen layout create an opportunity to deliver a mobile experience that feels native, where most web-based Todo tools fall short.

## Core User Experience

### Defining Experience

The core experience is a tight, three-action loop: **add, scan, complete**. These three interactions are equally important and equally frequent. The user opens the app, scans what's there, adds what's new, and checks off what's done — often in seconds. The entire product value lives inside this loop. Everything else is infrastructure to make it work.

### Platform Strategy

- **Web SPA** served responsively across desktop and mobile — both are primary contexts, neither is secondary
- **Desktop:** Mouse/keyboard-driven. Enter to add, click to complete/delete. Keyboard-first input.
- **Mobile:** Touch-driven. Tap targets sized for thumbs. Same single-screen layout, no hamburger menus or hidden panels.
- **No offline support** in MVP — assumes connectivity
- **No platform-specific capabilities** needed — standard browser APIs only

### Effortless Interactions

- **Adding a task:** Type and hit enter. No modal, no form, no category selection. The input is always visible and ready.
- **Completing a task:** Single click/tap. The state change is immediate and visually obvious. No confirmation dialog.
- **Scanning the list:** Active tasks are visually dominant. Completed tasks are present but recede. Status is communicated through visual weight, not labels or icons that require reading.
- **Deleting a task:** Single action, no confirmation. Re-adding is so fast that undo is unnecessary.

### Critical Success Moments

1. **First add:** The user types a task, hits enter, and it appears instantly. This is the moment they know the tool respects their time.
2. **The morning scan:** Opening the app and immediately knowing what's on the plate — no loading delay, no UI to navigate through. The list just *is there*.
3. **The satisfying check-off:** Completing a task and seeing it visually transition. This is the emotional reward that makes the tool feel good, not just functional.
4. **The "it just works" return:** Coming back after days and finding everything exactly as left. No stale state, no re-authentication, no "where was I?"

### Experience Principles

1. **Zero friction, always** — Every interaction should require the minimum possible effort. If it takes two actions, find a way to make it one. If it needs a confirmation, remove it.
2. **Instant feedback** — The UI responds before the server does. Optimistic updates are the default. The user should never wait for the app.
3. **Visual clarity over visual richness** — Status is communicated through visual weight and hierarchy, not through icons, badges, or color-coding systems. The design should be scannable, not decorated.
4. **The antidote to overkill** — Every feature, every UI element, every design decision must pass one test: does this make the add/scan/complete loop faster or clearer? If not, it doesn't belong.

## Desired Emotional Response

### Primary Emotional Goals

**In control and unburdened.** The app should feel like an extension of the user's thinking — not a separate tool that demands attention, configuration, or cognitive overhead. The user should never feel like they're "managing an app." They're managing their tasks, and the app is invisible infrastructure.

### Emotional Journey Mapping

| Moment | Desired Feeling |
|---|---|
| **Opening the app** | Instant recognition — "there's my list, right where I left it." Zero re-orientation. |
| **Adding a task** | Effortless capture — the thought moves from brain to list without friction. |
| **Scanning the list** | Clarity — immediate understanding of what's active and what's done. |
| **Completing a task** | Quiet satisfaction — "handled it." Not a celebration, just a clean transition. |
| **Something goes wrong** | Calm reassurance — "no big deal, try again." The app doesn't panic, so the user doesn't either. |
| **Returning after days** | Trust confirmed — everything is exactly as expected. No surprises. |

### Micro-Emotions

**Trust over skepticism** — The user never questions whether their data is safe, whether a task actually saved, or whether the app will work tomorrow. Reliability is felt, not promised.

**Accomplishment over frustration** — Checking things off feels good. Not gamified, not over-designed — just a clean, satisfying signal that something is done. The cumulative effect of clearing tasks should feel like momentum, not obligation.

**Confidence over confusion** — Supported by the first two. When the app is trustworthy and completing tasks feels right, the user operates with quiet confidence throughout.

### Design Implications

- **Trust → No ambiguous states.** Every action produces clear, immediate visual confirmation. If a task is saved, the user knows. If it failed, they know that too. No spinners lingering, no silent failures.
- **Accomplishment → Subtle but definite completion feedback.** The visual transition from active to completed should feel clean and final — a shift in visual weight, not confetti. The satisfaction comes from clarity, not animation.
- **Calm error handling → Understated, actionable error messages.** Errors appear inline, use neutral language ("Couldn't save — tap to retry"), and disappear once resolved. No modals, no red alerts, no exclamation marks.
- **Unburdened → No UI elements that create obligation.** No unread counts, no streak trackers, no "you have 3 tasks overdue." The list is information, not pressure.

### Emotional Design Principles

1. **Quiet confidence** — The app communicates through understatement. Success is shown, not announced. Errors are noted, not alarmed. The emotional register is calm and assured.
2. **Earned trust** — Trust is built through consistent behavior, not through messaging. Every session that works exactly as expected deepens the user's confidence in the tool.
3. **Satisfaction through simplicity** — The reward isn't in completing a task — it's in how easy the whole process was. The emotional payoff is "that was effortless," not "that was exciting."

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Todoist**
- Strengths: Best-in-class quick-add (always-visible input, enter to submit), clean visual hierarchy with scannable task lists, completed tasks fade to communicate status through visual weight, rock-solid data persistence across sessions
- Weakness for our use case: Feature accumulation creates cognitive overhead — projects, labels, filters, priorities, collaboration, and gamification all compete for attention in what should be a simple list experience

**TickTick**
- Strengths: Polished interaction design with smooth, intentional transitions and animations, strong mobile experience with gesture-based interactions
- Weakness for our use case: Feature density serves power users who want a productivity suite, not a user who wants a single fast list

### Transferable UX Patterns

**Input Pattern (from Todoist):** Always-visible text input at a consistent position. Enter to submit. No modal, no extra fields, no confirmation. The input field is the primary call-to-action by position, not by visual loudness.

**Completion Visual (from Todoist):** Completed tasks shift in visual weight — reduced opacity, muted text, strikethrough. Status is communicated through the visual system, not through separate status indicators.

**Transition Quality (from TickTick):** State changes (add, complete, delete) use subtle, fast transitions that make the UI feel intentional and responsive rather than abrupt or static. Animations serve comprehension, not decoration.

**Reliability Pattern (from both):** Data is always present on load. No loading screens for returning users under normal conditions. The list appears instantly because it's the only thing the app needs to render.

### Anti-Patterns to Avoid

- **Navigation complexity** — No sidebars, tabs, drawers, or multi-panel layouts. One screen, one list.
- **Feature creep UI** — No priority levels, labels, categories, or project organization. These are the exact patterns that make existing tools feel like overkill.
- **Gamification** — No karma, streaks, or productivity scores. Accomplishment comes from the work, not from the app rewarding you for it.
- **Configuration surface** — No settings screen. No preferences. No theme picker (in MVP). The app works one way, and that way is the right way.
- **Onboarding ceremony** — No tooltips, no walkthrough, no "getting started" flow. The interface is self-evident or it has failed.

### Design Inspiration Strategy

**Adopt directly:**
- Always-visible input field with enter-to-submit (Todoist pattern)
- Visual weight shift for completed tasks (opacity/strikethrough)
- Single-screen, list-is-the-app layout

**Adapt for our context:**
- TickTick's transition polish, but faster and more subtle — our speed target means animations must be under 150ms
- Todoist's task list density, but with more breathing room — fewer tasks expected, so each can have more vertical space

**Reject entirely:**
- Any organizational hierarchy (projects, labels, filters)
- Any social or collaborative features
- Any gamification or productivity metrics
- Any multi-view or multi-mode interface

## Design System Foundation

### Design System Choice

**Tailwind CSS** — utility-first CSS framework with no component library layer. All UI components are built directly with Tailwind utility classes, giving full visual control with zero runtime overhead.

### Rationale for Selection

- **Performance alignment:** No component library runtime means a smaller bundle and faster initial load, directly supporting the sub-1-second page load target
- **Anti-overkill consistency:** Tailwind provides exactly the styling primitives needed without imposing component opinions, patterns, or abstractions that would contradict the project's philosophy
- **Solo developer efficiency:** Utility classes enable rapid iteration without context-switching between CSS files and component code. No library version management overhead.
- **Visual control:** The app's visual identity — quiet confidence, visual weight as the primary communication tool — requires precise control over spacing, opacity, typography, and transitions. Tailwind provides this without fighting a library's defaults.
- **Minimal component surface:** The entire UI consists of a handful of elements (input field, task rows, action buttons, error messages). A full component library would be overhead for this scope.

### Implementation Approach

- Tailwind CSS configured with a minimal, project-specific theme
- No additional UI component libraries — all components built from Tailwind utilities
- Responsive design handled through Tailwind's built-in breakpoint system (`sm:`, `md:`, `lg:`)
- Transitions and animations via Tailwind's transition utilities, constrained to under 150ms
- Custom theme values only where Tailwind defaults don't match the design (specific colors, spacing adjustments)

### Customization Strategy

- **Theme tokens:** Define a tight color palette, typography scale, and spacing rhythm in `tailwind.config` — no more than needed for the single-screen interface
- **Component patterns:** Establish consistent utility class combinations for the few recurring elements (task row, input, button) as reusable component code, not as a design system abstraction
- **State variants:** Use Tailwind's state modifiers (`hover:`, `focus:`, `disabled:`, `transition-`) to implement the micro-interactions defined in our experience principles
- **Dark mode:** Not in MVP, but Tailwind's `dark:` variant makes future addition straightforward with no architectural changes

## Defining Core Experience

### Defining Experience

**"Type a thought, hit enter, it's captured — instantly and permanently."**

This is the interaction that defines bmad-playground. The value proposition is compression: the distance between having a thought and having it reliably stored is as close to zero as possible. Everything in the app exists to support this moment and the loop it creates — add, scan, complete, repeat.

### User Mental Model

The user's mental model is straightforward: **a list that's always there.** Not a project management tool, not a productivity system — a list. Items go on, items come off. The list persists. There's no hierarchy, no categorization, no workflow. The mental model maps directly to the interface because there's nothing to abstract.

Users bring zero learning curve because the interaction pattern (text input + enter) is universal. The only expectation to meet is speed and reliability — the list updates instantly and is always accurate.

### Success Criteria

- **Capture speed:** The gap between "I need to remember this" and "it's on the list" is under 2 seconds (open app + type + enter)
- **Trust signal:** The task appears in the list immediately. No confirmation needed — its presence *is* the confirmation.
- **Scan clarity:** On return, the user knows their full task state within 1 second of opening the app
- **Completion satisfaction:** Marking a task done produces a clean, immediate visual shift that registers as "handled"
- **Zero confusion:** At no point does the user wonder "did that work?" or "where did that go?"

### Novel UX Patterns

**No novel patterns.** This is entirely established interaction design — text input, list display, click-to-toggle, click-to-delete. The innovation is subtractive: removing every feature, option, and UI element that existing tools layer on top of these fundamentals.

The unique twist is **radical restraint.** The app deliberately refuses to grow beyond its core loop. This restraint is itself the design decision — it's what makes the experience feel different from Todoist or TickTick, even though the individual interactions are identical.

### Experience Mechanics

**1. Initiation — Adding a Task:**
- The input field is always visible, always focused on page load (desktop)
- On mobile, the input is at the top of the screen, one tap to focus
- No button needed — enter key submits. The absence of a submit button reinforces speed.

**2. Interaction — The Core Loop:**
- Type task text → press enter → task appears at top/bottom of active list instantly
- Scan the list — active tasks are visually dominant, completed tasks recede
- Click/tap the task or its checkbox → immediate visual transition to completed state
- Click/tap delete → task disappears with a brief, subtle exit transition

**3. Feedback — Knowing It Worked:**
- Task addition: the new item appears in the list. No toast, no animation flourish — its presence is the feedback.
- Task completion: visual weight shifts (opacity reduction, strikethrough). The transition is the feedback.
- Task deletion: the item exits the list smoothly. The absence is the feedback.
- Errors: inline message appears near the failed action. Calm language, retry option.

**4. Completion — What's Next:**
- There is no "done" state for the app. The user closes the tab when they're done.
- The list is always current. There's no save action, no sync indicator, no "all caught up" message.
- The user leaves knowing the list will be identical when they return.

## Visual Design Foundation

### Color System

**Palette Philosophy:** Neutral-dominant with a single accent. The color system should feel like a well-made tool — present but not attention-seeking. Color is used for communication (status, errors), not decoration.

**Base Colors:**
- **Background:** Clean white (`#FFFFFF`) or very subtle warm gray (`#FAFAF9`) — a surface that disappears
- **Text primary:** Near-black (`#1C1917`) — high contrast, easy to scan
- **Text secondary:** Medium gray (`#78716C`) — for completed tasks and metadata
- **Border/divider:** Light gray (`#E7E5E4`) — subtle separation without visual noise

**Functional Colors:**
- **Interactive/accent:** A single muted teal (`#0D9488`) — used sparingly for focus rings, active states, and the input field caret. Not a "brand color" — a utility signal.
- **Error:** Warm, muted red (`#DC2626` at reduced opacity) — communicates "attention" without alarm
- **Success/completion:** No dedicated color — completion is communicated through opacity and strikethrough, not through green checkmarks

**Color Usage Rules:**
- No more than 3 colors visible at any time (background, text, accent)
- Color never carries meaning alone — always paired with shape, position, or text
- Completed tasks use opacity reduction (`opacity-50`) rather than a different color

### Typography System

**Typeface:** System font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) — loads instantly (no web font request), feels native on every platform, and reinforces the "tool, not an app" identity.

**Type Scale (minimal):**
- **App title:** 1.25rem / 600 weight — present but not dominant
- **Task text:** 1rem / 400 weight — the default reading size, optimized for scannability
- **Completed task text:** 1rem / 400 weight + strikethrough + reduced opacity — same size, diminished presence
- **Input placeholder:** 1rem / 400 weight, secondary text color
- **Error messages:** 0.875rem / 400 weight — smaller, understated

**Typography Rules:**
- One font family, two weights maximum (400 regular, 600 semi-bold)
- No uppercase transforms, no letter-spacing adjustments — keep it natural
- Line height: 1.5 for task text, ensuring comfortable readability

### Spacing & Layout Foundation

**Spacing Unit:** 8px base grid. All spacing values are multiples of 8 (8, 16, 24, 32, 48).

**Layout Structure:**
- **Max content width:** 640px, centered — the list never stretches across a wide monitor. This constraint reinforces focus and scannability.
- **Horizontal padding:** 16px on mobile, 24px on desktop — comfortable margins without wasting space
- **Task row height:** Generous — 56px minimum touch target, with 16px vertical padding. Each task has room to breathe.
- **Task spacing:** 8px gap between task rows — enough separation to distinguish items without fragmenting the list
- **Input field:** 48px height, 16px internal padding — prominent but not oversized

**Layout Principles:**
- **Vertical rhythm over density** — Fewer tasks visible per screen is acceptable. Scannability comes from spacing, not compression.
- **Single column, always** — No sidebars, no panels, no split views. One column of content, centered.
- **Consistent spacing** — The same 16px padding appears everywhere. Predictability in spacing reduces cognitive load.

### Accessibility Considerations

- **Contrast ratios:** Primary text on background meets WCAG AA (minimum 4.5:1). The chosen near-black on white exceeds 15:1.
- **Touch targets:** All interactive elements (checkbox, delete button) meet 44x44px minimum on mobile
- **Focus indicators:** Visible focus ring using the accent color for keyboard navigation
- **No color-only signaling:** Completed state uses opacity + strikethrough, not just color change. Error states use text messages, not just red highlighting.
- **System font:** Respects user's system-level font size preferences by using rem units

## Design Direction Decision

### Design Directions Explored

Eight visual directions were generated and evaluated, ranging from minimal clean (pure white, thin borders) to dark focused (dark background, teal accent). Each explored different approaches to layout, color temperature, spacing, and visual weight while maintaining the single-screen, single-column Todo list structure.

Directions explored: Minimal Clean, Card-Based, Bottom Input (Mobile-First), Borderless Minimal, Dense & Efficient, Warm & Grounded, Dark & Focused, Accent Line.

Full interactive comparison available at `planning-artifacts/ux-design-directions.html`.

### Chosen Direction

**Direction 6: Warm & Grounded**

Warm cream tones with an amber accent color. Tasks rendered as soft-bordered cards on a warm off-white background. Round checkboxes, generous padding, and subtle hover states. The overall feeling is tactile and grounded — closer to a quality notebook than a digital interface.

**Key Visual Elements:**
- **Background:** Warm cream (`#f5f0eb`) — not cold white, not yellow. A neutral warmth.
- **Card surface:** Near-white warm (`#fffcf9`) with subtle warm border (`#e7e0d8`)
- **Accent color:** Amber/brown (`#92400e`) — replaces the teal from the visual foundation. Used for focus states and checked checkboxes.
- **Text:** Dark warm gray (`#292524`) — high contrast but softer than pure black
- **Completion:** Strikethrough + 40% opacity — tasks fade but remain present

### Design Rationale

- **Warmth communicates calm** — The cream palette creates an emotional register that matches "quiet confidence" better than clinical white. It's inviting without being playful.
- **Tactile quality** — The subtle borders and card treatment make each task feel like a discrete, real object. This supports the "quality tool" identity.
- **Amber accent is understated** — Unlike a bright teal or blue, the amber accent blends into the warm palette rather than demanding attention. It signals interactivity without shouting.
- **Differentiation** — Most Todo apps use cold whites and blues. The warm palette immediately signals "this is different" without any feature differences needed.

### Implementation Approach

**Updated color tokens for Tailwind config:**
- `bg-surface`: `#f5f0eb` (page background)
- `bg-card`: `#fffcf9` (task cards, input)
- `border-default`: `#e7e0d8` (card borders)
- `border-hover`: `#d6cfc7` (hover state borders)
- `text-primary`: `#292524` (task text)
- `text-secondary`: `#a8a29e` (completed tasks, placeholders)
- `accent`: `#92400e` (focus rings, checked state)
- `accent-bg`: `#92400e` (checkbox fill)
- `error`: `#b45309` (error messages — warm amber-red, consistent with palette)

**Note:** This updates the visual foundation color system from step 8. The teal accent (`#0d9488`) is replaced by amber (`#92400e`) to match the warm direction. All other visual foundation decisions (typography, spacing, layout) remain unchanged.

## User Journey Flows

### Core Loop Flow

The primary interaction flow covering add, scan, complete, and delete — the actions that define every session.

```mermaid
flowchart TD
    A[User opens app] --> B[App loads task list from API]
    B --> C{Tasks exist?}
    C -->|No| D[Show empty state]
    C -->|Yes| E[Display task list]
    D --> F[Input field focused, ready]
    E --> F

    F --> G{User action?}

    G -->|Types + Enter| H[Optimistic: Add task to list]
    H --> I[POST to API]
    I -->|Success| J[Confirm — task persists]
    I -->|Failure| K[Show inline error, retry option]
    J --> F
    K --> F

    G -->|Clicks checkbox| L[Optimistic: Toggle completion state]
    L --> M[PATCH to API]
    M -->|Success| N[Confirm — state persists]
    M -->|Failure| O[Revert visual state, show error]
    N --> F
    O --> F

    G -->|Clicks delete| P[Optimistic: Remove task from list]
    P --> Q[DELETE to API]
    Q -->|Success| R[Task gone permanently]
    Q -->|Failure| S[Restore task, show error]
    R --> F
    S --> F

    G -->|Scans list| F
```

**Key design decisions:**
- **Optimistic updates for every action** — The UI changes before the server responds. This is how sub-100ms interactions are achieved.
- **Revert on failure** — If the server rejects the action, the UI silently reverts and shows an inline error. The user is never left in an inconsistent state.
- **Input stays ready** — After every action, the input field remains accessible. No re-focusing, no mode changes.

### Error Recovery Flow

How the app handles network failures and edge cases without breaking the user's flow.

```mermaid
flowchart TD
    A[User performs action] --> B[Optimistic UI update]
    B --> C[API request sent]
    C -->|Network error| D[Revert optimistic update]
    D --> E[Show inline error near action]
    E --> F["'Couldn't save — tap to retry'"]

    F --> G{User response?}
    G -->|Taps retry| H[Resend API request]
    H -->|Success| I[Apply update, dismiss error]
    H -->|Failure| F

    G -->|Continues other work| J[Error persists but doesn't block]
    J --> K[User can retry later or ignore]

    C -->|Timeout| D
    C -->|Server error 5xx| D
    C -->|Validation error 4xx| L[Revert update]
    L --> M[Show specific error message]
    M --> F
```

**Key design decisions:**
- **Errors are local, not global** — An error on one action doesn't affect other tasks or block the interface
- **No modals or blocking dialogs** — Errors appear inline, near the action that failed
- **Retry is always available** — One tap/click to retry. No "reload the page" requirement.
- **Calm language** — "Couldn't save" not "Error 500: Internal Server Error"

### App States Flow

The lifecycle of the app from first visit through regular use.

```mermaid
flowchart TD
    A[First visit ever] --> B[Empty state]
    B --> C["Message: 'What needs to be done?'"]
    C --> D[Input field focused]

    D --> E[User adds first task]
    E --> F[Active list — 1+ tasks]

    F --> G{All tasks completed?}
    G -->|Yes| H[All tasks shown as completed]
    H --> I[Input still ready for new tasks]
    G -->|No| F

    F --> J[User closes tab]
    J --> K[Next visit]
    K --> L[App loads — list appears instantly]
    L --> F

    F --> M{All tasks deleted?}
    M -->|Yes| B
    M -->|No| F
```

**State descriptions:**
- **Empty state:** Clean screen with input field and placeholder text. No illustration, no onboarding — just the input, ready. The placeholder ("What needs to be done?") is the only instruction the app ever gives.
- **Loading state:** On first load, a brief moment where the list is fetching. If data returns within 100ms (expected), no loading indicator is shown. If slower, a subtle skeleton or fade-in prevents layout shift.
- **Active list:** Tasks visible, input ready. This is the default state for 99% of sessions.
- **Error state:** Inline messages attached to the failed action. Never a full-screen error. The rest of the app remains functional.

### Journey Patterns

**Optimistic-Revert Pattern:**
Every user action follows the same sequence: immediate visual feedback → background API call → confirm or revert. This pattern is used for add, complete, uncomplete, and delete. Consistency means the user learns one behavior pattern and trusts it everywhere.

**Inline Error Pattern:**
All errors appear as small text near the action that triggered them. Same visual treatment, same language style, same retry mechanism. No toasts, no banners, no modals.

**Always-Ready Input Pattern:**
The input field is never disabled, hidden, or unfocused by the system. After any action (add, complete, delete, error), the input remains accessible. The user is never "locked out" of adding a task.

### Flow Optimization Principles

1. **Zero dead ends** — Every state has a clear next action. Empty state → add a task. Error → retry. All completed → add more or close the tab.
2. **No confirmation dialogs** — Delete is immediate. Complete is immediate. The speed of recovery (re-adding a task takes 2 seconds) makes confirmation unnecessary.
3. **Progressive loading** — Show what you have immediately. If the API is slow, render the shell first. Never show a blank screen.
4. **Action proximity** — Feedback appears near the action that triggered it. The user's eyes don't need to jump to a toast in the corner or a banner at the top.

## Component Strategy

### Design System Components

**Tailwind CSS provides styling primitives, not components.** There is no component library to audit for coverage. Every component is built from Tailwind utility classes, which means full control over every element with zero abstraction overhead.

**Available from Tailwind:**
- Typography utilities (font sizes, weights, line heights)
- Color utilities (mapped to our warm palette via custom theme)
- Spacing utilities (margin, padding on 8px grid)
- Border and shadow utilities (card borders, hover effects)
- Transition utilities (for sub-150ms state changes)
- Responsive breakpoints (`sm:`, `md:`, `lg:`)
- State modifiers (`hover:`, `focus:`, `disabled:`)

**Gap: Everything is a gap.** All five components must be built from scratch — but that's exactly what we want for this project.

### Custom Components

#### TaskInput

**Purpose:** Capture new tasks from the user. The primary entry point for the core loop.
**Anatomy:** Single text input field inside a warm card-style container with rounded corners and subtle border.
**States:**
- **Default:** Placeholder text ("What needs to be done?"), warm card background (`#fffcf9`), default border (`#e7e0d8`)
- **Focused:** Border transitions to accent color (`#92400e`), placeholder remains until typing begins
- **Typing:** User text replaces placeholder, standard text color (`#292524`)
- **Submitting:** No visible change — optimistic add means the task appears in the list instantly on enter
- **Error:** If the subsequent API call fails, the error appears below the input (handled by InlineError), input itself is unaffected
**Interaction:** Type text → press Enter → input clears → task appears in list. No submit button.
**Accessibility:** `<input>` with `aria-label="Add a new task"`. Enter key submits. Auto-focused on page load (desktop only).

#### TaskItem

**Purpose:** Display a single task with its completion state and delete action.
**Anatomy:** Warm card container with: round checkbox (left), task text (center, flex), delete button (right, hidden until hover/focus).
**States:**
- **Active:** Full opacity, card background (`#fffcf9`), border (`#e7e0d8`), unchecked checkbox
- **Active hovered:** Border darkens (`#d6cfc7`), delete button becomes visible
- **Completed:** Checkbox filled with accent (`#92400e`), text gets strikethrough + `opacity-40`, card remains but visually recedes
- **Completing (transition):** 150ms transition on opacity and text-decoration. Checkbox fills immediately.
- **Deleting (transition):** Brief fade-out or slide-out (100-150ms) before removal from DOM
- **Error:** InlineError component appears below the task card if an action failed
**Interaction:**
- Click/tap checkbox → toggle completion state (optimistic)
- Click/tap delete button → remove task (optimistic)
- No drag, no edit-in-place, no long-press (MVP)
**Accessibility:** Each task is a `<li>` in a list. Checkbox is `<button>` with `role="checkbox"` and `aria-checked`. Delete is `<button>` with `aria-label="Delete task: {task text}"`. Tab navigation moves through checkbox → delete for each task.

#### TaskList

**Purpose:** Container that renders all TaskItem components in order.
**Anatomy:** Vertical flex column with 6-8px gap between task cards. No header, no footer, no pagination.
**States:**
- **Populated:** Renders TaskItem components. Active tasks first, completed tasks below (or interleaved — to confirm with implementation).
- **Loading:** If initial fetch takes >100ms, show 2-3 skeleton card shapes (same dimensions as TaskItem) with subtle pulse animation. Disappears when data arrives.
- **Empty:** Delegates to EmptyState component.
**Interaction:** Scrollable if tasks exceed viewport. No virtual scrolling needed (task count will be small).
**Accessibility:** `<ul role="list">` containing `<li>` elements. `aria-label="Task list"`.

#### InlineError

**Purpose:** Display actionable error messages near the action that failed.
**Anatomy:** Small text line with error message + "tap to retry" action link. Appears below the component that triggered the error.
**States:**
- **Visible:** Error text in warm amber-red (`#b45309`), 0.875rem font size, with underlined "retry" link
- **Retrying:** Error text updates to "Retrying..." (brief, then resolves to success or back to error)
- **Dismissed:** Fades out on successful retry (100ms transition)
**Content:** Calm, specific language:
- Add failure: "Couldn't add task — tap to retry"
- Complete failure: "Couldn't update — tap to retry"
- Delete failure: "Couldn't delete — tap to retry"
- Load failure: "Couldn't load tasks — tap to retry"
**Interaction:** Click/tap "retry" → resend the failed API request.
**Accessibility:** `role="alert"` for screen reader announcement. Retry link is keyboard-focusable.

#### EmptyState

**Purpose:** First-visit and all-deleted state. Communicates that the app is ready without explaining how it works.
**Anatomy:** Centered area above (or around) the input field. Minimal — no illustration, no icon, no call-to-action button. The input field's placeholder *is* the instruction.
**States:**
- **Default (no tasks):** The TaskInput is displayed with placeholder text. Optionally a single line of subtle secondary text above: nothing heavy, nothing instructional.
- **Loading (first visit):** Same as TaskList loading state — brief skeleton, then resolves to empty state.
**Interaction:** The user's only action is to start typing. The empty state doesn't have interactive elements beyond the input.
**Accessibility:** No special requirements beyond the input field's own accessibility.

### Component Implementation Strategy

- **No component library abstraction.** Components are React (or framework) components styled with Tailwind classes directly. No design tokens file, no theme provider, no styled-components layer.
- **Co-located styles.** Tailwind classes live in the component JSX/TSX. No separate CSS files.
- **Consistent class patterns.** The same Tailwind class combinations for card styling, text colors, and transitions are used across TaskInput, TaskItem, and InlineError for visual consistency.
- **State management at the list level.** TaskList owns the task data and passes props down. TaskItem and TaskInput are presentational with callback props.

### Implementation Roadmap

**All components ship in MVP — there are only five.**

**Build order (dependency-driven):**
1. **TaskInput** — Can be built and tested in isolation. Enter-to-submit behavior is the first thing to validate.
2. **TaskItem** — Depends on having a task data shape defined. Build with all states (active, completed, hover, deleting).
3. **InlineError** — Generic component, used by TaskItem and TaskInput. Build once, use everywhere.
4. **TaskList** — Composes TaskItem and TaskInput. Add loading skeleton and empty state delegation.
5. **EmptyState** — Simplest component. Built last because it's just the absence of TaskItems.

## UX Consistency Patterns

### Interaction Patterns

**Click/Tap Behavior:**
- Every interactive element responds on `mousedown`/`touchstart`, not `mouseup`/`touchend` — this shaves perceptible milliseconds and makes the app feel faster
- Single action per element. No double-click, no long-press, no swipe gestures (MVP)
- No hover-dependent functionality — hover reveals the delete button, but delete is also accessible via keyboard focus and touch

**Keyboard Behavior:**
- `Enter` in the input field → submit task
- `Tab` → move through interactive elements (input → first task checkbox → first task delete → next task...)
- `Space` on a focused checkbox → toggle completion
- `Enter` or `Space` on a focused delete button → delete task
- No custom keyboard shortcuts in MVP

**Input Behavior:**
- Input field accepts any text. No character limit, no validation rules, no formatting
- Empty input + Enter → no action (silent ignore, no error)
- Whitespace-only input + Enter → no action (silent ignore)
- Input clears immediately after successful submit — ready for the next task

### Feedback Patterns

**Success Feedback:**
- No explicit success messaging. The presence of the change *is* the success signal.
- Task added → it appears in the list. Task completed → visual state changes. Task deleted → it disappears.
- No toasts, no checkmarks, no "Task added!" messages. The UI is the feedback.

**Error Feedback:**
- All errors use the InlineError component (defined in component strategy)
- Errors appear directly below the element that triggered the failure
- Consistent language pattern: "Couldn't [action] — tap to retry"
- Error text: `#b45309`, 0.875rem, with underlined "retry" link
- Errors persist until resolved (retry succeeds) or the user navigates away
- Multiple errors can coexist — each is local to its trigger

**Loading Feedback:**
- Initial page load >100ms → skeleton cards (2-3 placeholder shapes pulsing)
- Individual action loading → no indicator. Optimistic updates make loading invisible.
- If an action takes >2 seconds (abnormal), no spinner appears — the user either sees success or an error. No intermediate "loading" state for individual actions.

**No Feedback (deliberate):**
- No "saved" indicators — the app auto-saves everything. Showing "saved" implies it might not save.
- No task counts — "3 tasks remaining" creates pressure. The list speaks for itself.
- No timestamps on tasks — when it was added doesn't matter for a personal daily list.

### State Transition Patterns

**Timing:**
- All visual transitions: 150ms maximum. Fast enough to feel instant, slow enough to be perceptible.
- CSS `transition` property, not JavaScript animation — keeps it lightweight and GPU-composited.

**Adding a task:**
- New task fades in (`opacity 0 → 1`, 150ms) at its position in the list
- No slide-down or push animation for existing tasks — they reflow naturally

**Completing a task:**
- Checkbox fills with accent color: immediate (no transition on fill)
- Text opacity + strikethrough: 150ms transition
- Card does not move position immediately — it stays in place. Reordering (if active-first sorting) can happen on next page load or with a subtle delayed reflow.

**Deleting a task:**
- Task card fades out (`opacity 1 → 0`, 100ms) then is removed from DOM
- Remaining tasks reflow to fill the gap naturally (no animated slide-up)

**Error appearing:**
- Error text fades in below the trigger element (`opacity 0 → 1`, 100ms)

**Error dismissing (on retry success):**
- Error text fades out (`opacity 1 → 0`, 100ms)

### Touch/Click Target Patterns

**Minimum sizes:**
- All interactive elements: 44x44px minimum touch target on mobile (per WCAG 2.5.5)
- Checkbox: 20px visual size, but 44px tap area (padding extends the hit zone)
- Delete button: 44px tap area, visually smaller icon within

**Spacing between targets:**
- Minimum 8px gap between adjacent interactive elements to prevent mis-taps
- Task cards have 6-8px vertical gap — sufficient since the interactive elements (checkbox, delete) are on opposite sides of the card

**Touch feedback:**
- On touch devices: `:active` state provides brief visual feedback (slight opacity change or background shift) on interactive elements
- No `touch-delay` — CSS `touch-action: manipulation` removes the 300ms delay on mobile browsers

**Consistency rule:**
- Every interactive element in the app follows the same sizing and spacing rules. The checkbox in task 1 behaves identically to the checkbox in task 50. No exceptions.

## Responsive Design & Accessibility

### Responsive Strategy

**Approach: Single layout, adaptive spacing.** The 640px max-width, single-column layout means the app is inherently responsive. There is no layout transformation between mobile and desktop — the same structure works everywhere. Only spacing and touch behavior adapt.

**Desktop (640px+ viewport):**
- Content centered with `max-width: 640px`
- 24px horizontal padding
- Input auto-focused on page load
- Delete button revealed on hover
- Mouse cursor interactions

**Mobile (<640px viewport):**
- Content fills available width
- 16px horizontal padding
- Input not auto-focused (avoids keyboard popping up on load)
- Delete button always visible (no hover on touch devices)
- Touch interactions with 44px minimum targets
- `touch-action: manipulation` to eliminate 300ms tap delay

**What doesn't change:**
- Component structure — identical on all devices
- Task card height and internal padding — same everywhere
- Font sizes — same rem values, no scaling per breakpoint
- Visual hierarchy — same colors, weights, and opacity values
- Interaction patterns — same actions, same feedback

### Breakpoint Strategy

**Two breakpoints only:**

| Breakpoint | Range | Tailwind | Purpose |
|---|---|---|---|
| Mobile | <640px | Default (mobile-first) | Full-width layout, touch-optimized |
| Desktop | 640px+ | `sm:` | Centered content, hover states enabled |

**Why only two:**
- The layout is a single centered column — there's nothing to rearrange at intermediate sizes
- Tablet in portrait behaves like mobile. Tablet in landscape behaves like desktop. Both work without a dedicated breakpoint.
- Fewer breakpoints = fewer states to test = fewer bugs

**Mobile-first implementation:** Base styles target mobile. `sm:` modifier adds desktop enhancements (centered content, hover reveals, auto-focus).

### Accessibility Strategy

**Target: Practical good practice, not formal certification.** The app implements solid accessibility fundamentals without targeting formal WCAG AA audit compliance. The simplicity of the interface (five components, one screen, no navigation) means good semantic HTML gets us most of the way there naturally.

**What we implement:**

**Semantic HTML:**
- `<main>` wrapping the app content
- `<h1>` for the app title
- `<ul>` with `<li>` for the task list
- `<input>` with proper labeling for task entry
- `<button>` for all interactive elements (checkbox, delete, retry)

**Keyboard Navigation:**
- Full tab order through all interactive elements
- Enter/Space to activate buttons
- Enter to submit input
- Visible focus rings (accent color `#92400e`) on all focusable elements
- No keyboard traps — Tab always moves forward, Shift+Tab always moves back

**Screen Reader Support:**
- `aria-label` on input ("Add a new task")
- `role="checkbox"` + `aria-checked` on completion toggles
- `aria-label="Delete task: {text}"` on delete buttons
- `role="alert"` on error messages for automatic announcement
- `aria-label="Task list"` on the list container

**Color & Contrast:**
- Primary text (`#292524`) on card background (`#fffcf9`): contrast ratio ~15:1 (exceeds AA)
- Completed text at 40% opacity: contrast ratio ~4:1 (acceptable — strikethrough provides redundant signal)
- Error text (`#b45309`) on card background: contrast ratio ~5:1 (meets AA)
- No information conveyed by color alone — completion uses opacity + strikethrough, errors use text

**What we don't implement (out of scope for MVP):**
- Skip links (single-screen app with no navigation to skip)
- High contrast mode toggle (respects OS settings via system colors)
- Reduced motion support (transitions are ≤150ms, already minimal — but `prefers-reduced-motion` media query should disable them for users who opt out)
- ARIA live regions beyond error alerts

### Testing Strategy

**Responsive Testing:**
- Chrome DevTools device simulation for mobile/desktop breakpoints
- Real device testing on one iPhone and one Android phone
- Browser testing: latest Chrome, Firefox, Safari, Edge (per PRD)

**Accessibility Testing:**
- Run axe-core or Lighthouse accessibility audit — fix any critical/serious issues
- Keyboard-only walkthrough: verify all actions can be performed without a mouse
- VoiceOver (macOS/iOS) walkthrough: verify task list reads correctly, errors announce, actions are labeled

**What "passing" looks like:**
- All tasks can be added, completed, and deleted via keyboard only
- VoiceOver can read the task list and all interactive elements have labels
- No axe-core critical or serious violations
- All touch targets meet 44px minimum on mobile

### Implementation Guidelines

**For Tailwind responsive:**
```
// Mobile-first base styles
className="px-4 ..."

// Desktop enhancement
className="px-4 sm:px-6 sm:mx-auto sm:max-w-[640px] ..."
```

**For accessibility:**
- Use native HTML elements wherever possible (`<button>`, `<input>`, `<ul>`) — they have built-in keyboard and screen reader support
- Don't add ARIA attributes that duplicate native semantics
- Test with keyboard after building each component — don't defer accessibility to the end

**For reduced motion:**
```css
@media (prefers-reduced-motion: reduce) {
  * { transition-duration: 0ms !important; }
}
```
