# Client

React 19 frontend for the bmad-playground todo application. Built with Vite, styled with Tailwind CSS, and uses React Query for server state management.

## Tech Stack

| Technology             | Purpose                                |
| ---------------------- | -------------------------------------- |
| React 19               | UI library                             |
| TypeScript             | Type safety                            |
| Vite 8                 | Bundler and dev server                 |
| Tailwind CSS 4         | Utility-first styling                  |
| React Query (TanStack) | Server state, caching, and retry logic |
| Vitest                 | Unit testing                           |
| Testing Library        | Component testing utilities            |

## Scripts

```bash
npm run dev        # Start Vite dev server on port 5173
npm run build      # TypeScript check + production build
npm run preview    # Preview production build locally
npm test           # Run tests once
npm run test:watch # Run tests in watch mode
npm run lint       # Run ESLint
```

## Project Structure

```
src/
├── api/
│   └── todoApi.ts        # HTTP client functions for the todo API
├── components/
│   ├── TaskInput.tsx      # New todo input field
│   ├── TaskList.tsx       # Todo list container with filtering
│   ├── TaskItem.tsx       # Individual todo with toggle and delete actions
│   ├── EmptyState.tsx     # Placeholder when no todos exist
│   ├── SkeletonLoader.tsx # Loading state skeleton UI
│   └── InlineError.tsx    # Error display with retry capability
├── hooks/
│   ├── useTodos.ts        # Query all todos
│   ├── useCreateTodo.ts   # Create todo mutation
│   ├── useToggleTodo.ts   # Toggle completion mutation
│   └── useDeleteTodo.ts   # Delete todo mutation
├── types/
│   └── todo.ts            # Todo type definitions
├── App.tsx                # Root application component
└── main.tsx               # Application entry point
```

All components have accompanying `.test.tsx` files with tests using Vitest and Testing Library.

## Environment Variables

See `.env.example` for defaults.

| Variable       | Description          | Default                     |
| -------------- | -------------------- | --------------------------- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |
