# bmad-playground

A full-stack TypeScript todo application built with Fastify, React, and PostgreSQL. Designed as a modern reference implementation for monorepo development with Docker-first local infrastructure.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Query |
| Backend | Fastify 5, TypeScript, Node.js |
| Database | PostgreSQL 16 |
| Testing | Vitest (client), c8 (server) |
| Infrastructure | Docker Compose, Bash, concurrently |

## Architecture

```mermaid
graph TD
    Client["React Client<br/>:5173"]
    Server["Fastify API<br/>:3000"]
    DB["PostgreSQL<br/>:5433"]

    Client -->|HTTP /api/*| Server
    Server -->|SQL| DB

    subgraph Frontend
        Client
        RQ["React Query<br/>Cache & Retry"]
        Client --- RQ
    end

    subgraph Backend
        Server
        Plugins["Plugins<br/>CORS · Env · Postgres · Error Handling"]
        Routes["Routes<br/>/api/todos"]
        Server --- Plugins
        Server --- Routes
    end

    subgraph Infrastructure
        DB
        Docker["Docker Compose"]
        Docker -.- DB
    end
```

## Prerequisites

- **Node.js** and **npm**
- **Docker** and **Docker Compose**

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd bmad-playground
```

### 2. Run setup

This installs dependencies, copies environment files, starts the PostgreSQL container, and waits for the database to be ready.

```bash
npm run setup
```

### 3. Start development servers

Launches both the Fastify API server and the Vite dev server concurrently.

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3000 |
| PostgreSQL | localhost:5433 |

## Project Structure

```
bmad-playground/
├── client/             # React frontend
│   └── src/
│       ├── api/        # React Query client
│       ├── components/ # UI components with tests
│       ├── hooks/      # Custom hooks (useTodos, useCreateTodo, etc.)
│       └── types/      # TypeScript definitions
├── server/             # Fastify backend
│   └── src/
│       ├── plugins/    # Autoloaded plugins (CORS, Postgres, env, errors)
│       ├── routes/     # API route handlers
│       └── utils/      # Data mapping utilities
├── db/
│   └── init.sql        # Database schema initialization
├── scripts/
│   └── setup.sh        # Environment bootstrap script
└── docker-compose.yml  # PostgreSQL service definition
```

## API Reference

All endpoints are prefixed with `/api`.

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|-------------|
| `GET` | `/health` | Health check (verifies database connectivity) | — |
| `GET` | `/todos` | Fetch all todos (newest first) | — |
| `POST` | `/todos` | Create a new todo | `{ "text": "string" }` |
| `PATCH` | `/todos/:id` | Update completion status | `{ "completed": boolean }` |
| `DELETE` | `/todos/:id` | Delete a todo | — |

### Response Format

```json
{
  "id": "uuid",
  "text": "string",
  "completed": false,
  "createdAt": "ISO 8601 timestamp"
}
```

## Running Tests

```bash
# Client unit tests (from project root)
cd client && npm test

# Server tests (from project root)
cd server && npm test
```

## Environment Configuration

Environment files are created automatically by `npm run setup`. To configure manually, copy the example files:

| File | Purpose |
|------|---------|
| `.env` | Docker Compose variables (Postgres credentials) |
| `server/.env` | API server config (DATABASE_URL, CORS_ORIGIN, PORT) |
| `client/.env` | Frontend config (VITE_API_URL) |
