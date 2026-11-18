#!/usr/bin/env bash
set -euo pipefail

cat <<'EOF'
Pshrimp npm scripts
===================

Setup (first time only):
  npm run generate-dump   Run the Python pipeline to build data/pshrimp.dump.sql.
                           Only needed once, or when the source data changes.

Database:
  npm run db:init         Start postgres (if needed) and load the dump into it.
                           Safe to rerun any time you want to reload the data.
  npm run db:reset        Wipe the postgres volume entirely, then run db:init.
                           Use this when the database itself seems corrupted
                           or you want a guaranteed-clean slate.
  npm run db:shell        Open a psql shell into the running database.

Services:
  npm run dev             Start all services in the foreground (docker compose up).
  npm run dev:detached    Same, but detached (-d).
  npm run stop            Stop all services (docker compose down).
  npm run build           Rebuild the service images.
  npm run logs            Tail logs for all services.
  npm run logs:server     Tail logs for the server only.
  npm run logs:client     Tail logs for the client only.

Run `npm run` with no arguments to see the raw list of script names.
See README.md for the full setup walkthrough.
EOF
