#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "Generating database dump from Python scripts..."
echo "This requires Python 3 and will install dependencies locally."
echo ""
echo "Starting PostgreSQL container..."
docker compose up -d postgres
echo "Waiting for PostgreSQL to be ready..."
sleep 5
echo ""
echo "Running Python import scripts in Docker container..."
docker run --rm \
  --network pshrimp-network \
  -v "$(pwd)/data:/data" \
  -v "$(pwd)/packages/scripts:/scripts" \
  -v glottolog-cache:/glottolog \
  -e DATABASE_URL=postgresql://pshrimp:postgres@postgres:5432/indexphonemica \
  -e GLOTTOLOG_PATH=/glottolog \
  -w /data \
  python:3.11-slim sh -c "
    pip install -q -r requirements.txt &&
    echo 'Initializing database schema...' &&
    python3 features_v0.1/init_db.py &&
    echo 'Building SQL data...' &&
    python3 build_sql.py &&
    echo 'Importing features...' &&
    python3 features_v0.1/import_features.py &&
    echo 'Data import complete!'
  "
echo ""
echo "Dumping database to data/pshrimp.dump.sql..."
docker compose exec -T postgres pg_dump -U pshrimp indexphonemica > data/pshrimp.dump.sql
echo "Database dump generated successfully!"
echo "File size: $(du -h data/pshrimp.dump.sql | cut -f1)"
