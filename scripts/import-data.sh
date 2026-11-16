#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [ ! -f data/pshrimp.dump.sql ]; then
  echo "Error: data/pshrimp.dump.sql not found!"
  echo "Run 'npm run generate-dump' first to create the database dump."
  exit 1
fi

echo "Dropping existing database (if any)..."
docker compose exec -T postgres psql -U pshrimp -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'indexphonemica' AND pid <> pg_backend_pid();" > /dev/null
docker compose exec -T postgres psql -U pshrimp -d postgres -c "DROP DATABASE IF EXISTS indexphonemica;"
docker compose exec -T postgres psql -U pshrimp -d postgres -c "CREATE DATABASE indexphonemica;"

echo "Importing database dump..."
cat data/pshrimp.dump.sql | docker compose exec -T postgres psql -U pshrimp -d indexphonemica
echo "Database import complete!"
