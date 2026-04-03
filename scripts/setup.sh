#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$(dirname "$SCRIPT_DIR")"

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
  if [ ! -f "$dir/.env.example" ]; then
    warn "No .env.example found in $dir — skipping"
    return
  fi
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
until $COMPOSE_CMD exec -T db pg_isready -U postgres >/dev/null 2>&1; do
  RETRIES=$((RETRIES - 1))
  if [ "$RETRIES" -le 0 ]; then
    error "Postgres did not become ready in time. Check 'docker compose logs db'."
  fi
  sleep 1
done
info "Postgres is ready."

# ---------- dependencies ----------

info "Installing root dependencies..."
npm install

info "Installing server dependencies..."
npm --prefix server install

info "Installing client dependencies..."
npm --prefix client install

# ---------- done ----------

echo ""
info "Setup complete! Run 'npm run dev' to start developing."
