# Server

Fastify 5 REST API serving the bmad-playground backend. Handles todo CRUD operations against a PostgreSQL database.

## Tech Stack

| Technology        | Purpose                            |
| ----------------- | ---------------------------------- |
| Fastify 5         | Web framework                      |
| TypeScript        | Type safety                        |
| @fastify/postgres | Database integration               |
| @fastify/autoload | Automatic plugin and route loading |
| @fastify/cors     | Cross-origin request handling      |
| @fastify/env      | Environment variable validation    |
| @fastify/sensible | HTTP error utilities               |

## Scripts

```bash
npm run dev       # Start dev server with TypeScript watch mode
npm run build:ts  # Compile TypeScript to JavaScript
npm start         # Start production server (requires build first)
npm test          # Run tests with c8 coverage
```

## Project Structure

```
src/
├── plugins/          # Autoloaded Fastify plugins
│   ├── cors.ts       # CORS configuration
│   ├── env.ts        # Environment variable schema and validation
│   ├── error-handler.ts  # Global error handling
│   └── postgres.ts   # PostgreSQL connection setup
├── routes/
│   ├── health/       # GET /health — database connectivity check
│   └── todos/        # CRUD endpoints for todos
│       ├── index.ts      # Route registration and schema wiring
│       ├── handlers.ts   # Request handlers
│       ├── handlers.test.ts  # Handler tests
│       └── schemas.ts    # Request/response JSON schemas
├── utils/
│   └── mapTodo.ts    # Database row to API response mapping (snake_case → camelCase)
└── app.ts            # Application entry point
```

## API Endpoints

All routes are prefixed with `/api` by the autoload configuration.

| Method   | Endpoint     | Description                             | Request Body               |
| -------- | ------------ | --------------------------------------- | -------------------------- |
| `GET`    | `/health`    | Health check (verifies DB connectivity) | —                          |
| `GET`    | `/todos`     | Fetch all todos (newest first)          | —                          |
| `POST`   | `/todos`     | Create a new todo                       | `{ "text": "string" }`     |
| `PATCH`  | `/todos/:id` | Update completion status                | `{ "completed": boolean }` |
| `DELETE` | `/todos/:id` | Delete a todo                           | —                          |

## Environment Variables

Defined and validated in `src/plugins/env.ts`. See `.env.example` for defaults.

| Variable       | Description                  | Default                                                       |
| -------------- | ---------------------------- | ------------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:postgres@localhost:5433/bmad_playground` |
| `CORS_ORIGIN`  | Allowed origin for CORS      | `http://localhost:5173`                                       |
| `PORT`         | Server listen port           | `3000`                                                        |
