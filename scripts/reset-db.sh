#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "Stopping services and removing volumes..."
docker compose down -v
echo "Starting PostgreSQL..."
docker compose up -d postgres
echo "Waiting for PostgreSQL to be ready..."
sleep 5
echo "Importing data..."
./scripts/import-data.sh
echo "Reset complete!"
