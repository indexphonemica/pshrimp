#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "Stopping services and removing volumes..."
docker compose down -v
echo "Importing data..."
./scripts/import-data.sh
echo "Reset complete!"
