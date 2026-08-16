# Pshrimp Monorepo

A unified monorepo for the Pshrimp phonological inventory search interface, combining the backend API, frontend client, and data import scripts.

## Architecture

This monorepo contains:

- **packages/server**: Node.js/Express backend API (port 1337)
- **packages/client**: React frontend application (port 3000)
- **packages/scripts**: Python utilities for data processing
- **data**: Database initialization scripts and doculect files

The application uses:
- PostgreSQL 15 for the database
- Docker Compose for orchestration
- npm workspaces for dependency management
- Named volumes for data persistence

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js >= 24.0.0 (for local development)
- Make (optional, but recommended)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/defseg/pshrimp.git
   cd pshrimp
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```

   The default values in `.env.example` are suitable for local development.

3. **Generate the database dump** (first time only)
   ```bash
   make generate-dump
   ```

   This runs the Python scripts to create `data/pshrimp.dump.sql`. This step only needs to be done once, or when the source data changes.

4. **Start all services**
   ```bash
   make dev
   # or: docker compose up
   ```

5. **Import the database** (in a new terminal)
   ```bash
   make import-data
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:1337

## Development Workflow

### Starting Services

```bash
# Start all services (attached mode - see logs)
make dev

# Start in background
npm run dev:detached

# Start only specific services
docker compose up postgres server
```

### Stopping Services

```bash
make stop
# or: docker compose down
```

### Hot Reload

Both the server and client support hot reload:
- **Server**: Edit files in `packages/server/src/` - Node.js `--watch` will restart automatically
- **Client**: Edit files in `packages/client/src/` - React dev server will reload automatically

### Database Management

```bash
# Import database dump
make import-data

# Access PostgreSQL shell
make db-shell

# Reset database (drop volumes and reimport)
make reset

# Regenerate database dump from Python scripts
make generate-dump
```

### Viewing Logs

```bash
# All services
npm run logs

# Specific service
npm run logs:server
npm run logs:client
docker compose logs -f postgres
```

### Installing Dependencies

```bash
# Install all workspace dependencies
npm install

# Install for specific workspace
npm install <package> --workspace=server
npm install <package> --workspace=client
```

## Project Structure

```
pshrimp/
├── packages/
│   ├── server/               # Backend API
│   │   ├── src/
│   │   │   ├── app.js        # Express application
│   │   │   └── db_client.js  # PostgreSQL client
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── client/               # Frontend React app
│   │   ├── src/
│   │   ├── public/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── scripts/              # Python data processing scripts
│       ├── phoible.csv       # Source phonological data
│       └── *.py              # Import and processing scripts
│
├── data/                     # Database import scripts
│   ├── build_sql.py          # Main data import script
│   ├── doculects/            # Language inventory files (.ini)
│   ├── features_v0.1/        # Feature import scripts
│   │   ├── init_db.py        # Database schema initialization
│   │   └── import_features.py
│   └── pshrimp.dump.sql      # Generated database dump (not in git)
│
├── docker compose.yml        # Service orchestration
├── .env.example              # Environment variables template
├── package.json              # Root workspace configuration
├── Makefile                  # Convenience commands
└── README.md                 # This file
```

## Environment Variables

Key environment variables (see `.env.example` for full list):

- `DATABASE_URL`: PostgreSQL connection string
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: Database credentials
- `NODE_ENV`: Environment mode (development/production)
- `PORT`: Server port (default: 1337)
- `IS_IPHON`: Legacy flag for database selection (set to 1)
- `REACT_APP_API_URL`: API endpoint for frontend

## Database

### Schema

The database contains:
- `segments`: Phonological segments/sounds
- `doculects`: Language varieties
- `features`: Phonological features
- Related tables for queries and metadata

### Import Process

The database import follows this workflow:

1. **One-time setup** (run `make generate-dump`):
   - `init_db.py` creates the schema
   - `build_sql.py` imports doculects and segments
   - `import_features.py` adds feature data
   - `pg_dump` creates `pshrimp.dump.sql`

2. **Regular usage** (run `make import-data`):
   - Loads the pre-generated dump file into PostgreSQL
   - Much faster than running Python scripts each time

### Data Persistence

The PostgreSQL data is stored in a Docker named volume (`pshrimp-db-data`), so it persists across container restarts. Only reimport the database if:
- The volume is deleted (`docker compose down -v`)
- You want to reset to a clean state (`make reset`)

## Docker Services

### postgres
- Image: `postgres:15-alpine`
- Port: 5432
- Volume: `pshrimp-db-data`
- Healthcheck: Ensures database is ready before starting dependent services

### server
- Build: `packages/server/Dockerfile`
- Port: 1337
- Hot reload: Enabled via volume mount
- Depends on: postgres (with healthcheck)

### client
- Build: `packages/client/Dockerfile`
- Port: 3000
- Hot reload: Enabled via volume mount

## Troubleshooting

### Database connection errors

```bash
# Check if postgres is running and healthy
docker compose ps

# View postgres logs
docker compose logs postgres

# Restart postgres
docker compose restart postgres
```

### Import fails with "dump file not found"

```bash
# Generate the dump file first
make generate-dump
```

### Port already in use

Edit `.env` to change ports:
```
PORT=1338  # Server port
```

Or change client port in `docker compose.yml`.

### Module not found errors

```bash
# Rebuild Docker images
make build

# Reinstall dependencies
npm install
```

### Database is empty

```bash
# Import the database dump
make import-data

# Check database contents
make db-shell
# In psql:
SELECT COUNT(*) FROM segments;
SELECT COUNT(*) FROM doculects;
\q
```

### Hot reload not working

Ensure volume mounts are properly configured in `docker compose.yml` and that you're editing files in the correct directory (not inside the container).

## Available Commands

Run `make help` to see all available commands:

```bash
make install        # Install dependencies
make dev            # Start all services
make stop           # Stop all services
make build          # Build Docker images
make import-data    # Import database dump
make db-shell       # Open PostgreSQL shell
make reset          # Reset database
make generate-dump  # Generate database dump from scripts
```

## Contributing

1. Make changes in the appropriate package directory
2. Test locally with `make dev`
3. Commit changes (database dump is gitignored if too large)
4. Create pull request

## License

MIT - See LICENSE file for details

## Links

- Frontend (deployed): https://defseg.io/pshrimp-client
- Backend API: https://defseg.io/pshrimp
- GitHub: https://github.com/defseg/pshrimp

## Note on Database Generation

The `make generate-dump` command requires Glottolog data. The scripts are likely compatible with Glottolog 4.3. To generate the database dump:

1. Clone Glottolog into the cache volume:
   ```bash
   docker run --rm -v glottolog-cache:/glottolog alpine/git \
     clone --depth 1 --branch v4.3 https://github.com/glottolog/glottolog.git /glottolog
   ```

2. Then run the generation script as documented above.

For now, you can develop without the database by commenting out the postgres dependency in docker-compose.yml.
