# Dev Setup Scripts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable developers to spin up the full local dev environment with two commands: `npm run setup` (one-time) and `npm run dev` (daily).

**Architecture:** A root `package.json` orchestrates the project. `scripts/setup.sh` handles one-time prerequisite checks, Docker, dependency installation, and env file creation. `concurrently` runs both client and server dev servers with labeled output.

**Tech Stack:** Bash, npm, concurrently, Docker Compose

---

### Task 1: Create `scripts/setup.sh`

**Files:**
- Create: `scripts/setup.sh`

- [ ] **Step 1: Create the setup script**

```bash
#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

info()  { echo -e "${GREEN}[setup]${NC} $1"; }
warn()  { echo -e "${YELLOW}[setup]${NC} $1"; }
error() { echo -e "${RED}[setup]${NC} $1"; exit 1; }

# ---------- prerequisites ----------

info "Checking prerequisites..."

command -v node  >/dev/null 2>&1 || error "node is not installed. Install Node.js from https://nodejs.org"
command -v npm   >/dev/null 2>&1 || error "npm is not installed. It ships with Node.js — reinstall Node."
command -v docker >/dev/null 2>&1 || error "docker is not installed. Install Docker from https://docs.docker.com/get-docker"

if docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
elif docker-compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose"
else
  error "docker compose is not available. Install Docker Compose: https://docs.docker.com/compose/install"
fi

info "node $(node -v) — npm $(npm -v) — docker $(docker -v | cut -d' ' -f3 | tr -d ',')"

# ---------- env files ----------

info "Setting up environment files..."

copy_env() {
  local dir="$1"
  if [ ! -f "$dir/.env" ]; then
    cp "$dir/.env.example" "$dir/.env"
    info "Created $dir/.env from .env.example"
  else
    warn "$dir/.env already exists — skipping"
  fi
}

copy_env "."
copy_env "server"
copy_env "client"

# ---------- docker ----------

info "Starting Docker services..."
$COMPOSE_CMD up -d

info "Waiting for Postgres to be ready..."
RETRIES=30
until docker compose exec db pg_isready -U postgres >/dev/null 2>&1; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    error "Postgres did not become ready in time. Check 'docker compose logs db'."
  fi
  sleep 1
done
info "Postgres is ready."

# ---------- dependencies ----------

info "Installing server dependencies..."
npm --prefix server install

info "Installing client dependencies..."
npm --prefix client install

# ---------- done ----------

echo ""
info "Setup complete! Run 'npm run dev' to start developing."
```

- [ ] **Step 2: Make the script executable**

Run: `chmod +x scripts/setup.sh`

- [ ] **Step 3: Verify the script runs successfully**

Run: `./scripts/setup.sh`

Expected: Each step prints a green `[setup]` label. Docker starts, Postgres becomes ready, dependencies install, and the final message says "Setup complete!"

- [ ] **Step 4: Commit**

```bash
git add scripts/setup.sh
git commit -m "Add setup script with prerequisite checks and env bootstrapping"
```

---

### Task 2: Create root `package.json`

**Files:**
- Create: `package.json`

- [ ] **Step 1: Create the root package.json**

```json
{
  "name": "bmad-playground",
  "private": true,
  "scripts": {
    "setup": "bash scripts/setup.sh",
    "dev": "concurrently -k -n server,client -c blue,magenta \"npm run dev --prefix server\" \"npm run dev --prefix client\""
  },
  "devDependencies": {
    "concurrently": "^9.0.0"
  }
}
```

- [ ] **Step 2: Install root dependencies**

Run: `npm install`

Expected: `concurrently` installs and `package-lock.json` is created.

- [ ] **Step 3: Verify `npm run dev` starts both servers**

Run: `npm run dev`

Expected: Two labeled streams appear — `[server]` (Fastify on port 3000) and `[client]` (Vite on port 5173). Ctrl-C stops both.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "Add root package.json with dev and setup scripts"
```
