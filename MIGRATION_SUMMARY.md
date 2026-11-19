# Pshrimp Monorepo Migration Summary

## ✅ Completed

### Structure Migration
- [x] Created monorepo structure under `pshrimp/`
- [x] Moved server code to `packages/server/`
- [x] Moved client code to `packages/client/`
- [x] Moved Python scripts to `packages/scripts/`
- [x] Moved data import scripts to `data/`
- [x] Initialized new git repository

### Configuration Files
- [x] Created root `package.json` with npm workspaces
- [x] Created `docker-compose.yml` with postgres, server, and client services
- [x] Created `.env.example` with all required environment variables
- [x] Created `.gitignore` for Node.js, Python, and Docker artifacts
- [x] Created `.dockerignore`
- [x] Created comprehensive `README.md`
- [x] Created Makefile (optional for NixOS users)

### Docker Setup
- [x] Created `packages/server/Dockerfile` (simplified, no workspace complexity)
- [x] Created `packages/client/Dockerfile` (simplified, no workspace complexity)
- [x] Configured Docker Compose with:
  - PostgreSQL 15 with healthcheck
  - Named volumes for data persistence
  - Hot reload for server and client
  - Environment variable configuration

### Code Updates
- [x] Updated `packages/server/package.json`:
  - Changed name to `@pshrimp/server`
  - Added `dev` script with `--watch` flag
  - Changed engine requirement to `>=24.0.0`
- [x] Updated `packages/client/package.json`:
  - Changed name to `@pshrimp/client`
- [x] Updated `packages/server/src/db_client.js`:
  - Now uses `DATABASE_URL` environment variable
  - Falls back to legacy config for compatibility
  - Proper SSL handling for production
- [x] Updated `data/features_v0.1/init_db.py`:
  - Uses `DATABASE_URL` from environment
- [x] Updated `data/build_sql.py`:
  - Uses `DATABASE_URL` from environment

### Testing
- [x] Successfully built server Docker image
- [x] Successfully built client Docker image
- [x] Started PostgreSQL container
- [x] Started server container (verified it runs)
- [x] Started client container (webpack dev server)
- [x] Verified server responds on port 1337

### Git
- [x] Created initial commit with all monorepo files

## ⏳ Remaining Tasks

### Database Setup
- [x] Clone Glottolog 4.3 into cache volume
- [x] Run Python scripts to generate database
- [x] Create `data/pshrimp.dump.sql` file
- [x] Import dump into PostgreSQL
- [x] Verify database has data

### Testing & Verification
- [x] Test server API with data
- [ ] Test client in browser (http://localhost:3000)
- [ ] Verify hot reload works
- [ ] Test full development workflow

### Optional Enhancements
- [x] Add shell.nix for NixOS users (direnv compatibility)
- [x] Remove or simplify Makefile (NixOS preference)
- [x] Add data dump to git or Git LFS (if small enough)
- [ ] Update client to fix deprecation warnings
- [ ] Fix client container stability issue

### Upgrades
- [x] React 19
- [x] react-leaflet 5 (requires React 19, might take some work)
- [x] Other dependencies (bootstrap, leaflet, react-tabs, express, pg)

## 📋 Current Status

**Working:**
- Docker Compose orchestration
- PostgreSQL database (empty)
- Server API (returns error due to empty DB)
- Client build process

**Known Issues:**
1. Client container exits after starting (needs investigation)
2. Database has no tables (needs Glottolog data to generate)
3. Glottolog dependency requires version 4.3

## 🚀 Quick Start (Once Database Is Ready)

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Import database (once dump file exists)
cat data/pshrimp.dump.sql | docker compose exec -T postgres psql -U pshrimp -d indexphonemica

# Access services
# Frontend: http://localhost:3000
# API: http://localhost:1337
```

## 📝 Notes for NixOS Users

The Makefile is provided for convenience but can be avoided by:
1. Using `docker compose` commands directly
2. Creating a `shell.nix` with required tools
3. Using npm scripts from `package.json`

Example commands without Make:
```bash
# Instead of: make dev
docker compose up

# Instead of: make stop
docker compose down

# Instead of: make build
docker compose build
```
