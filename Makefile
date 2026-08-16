.PHONY: help install dev stop build import-data db-shell reset generate-dump

help:
	@echo "Pshrimp Development Commands:"
	@echo "  make install        - Install dependencies"
	@echo "  make dev            - Start all services (docker compose up)"
	@echo "  make stop           - Stop all services"
	@echo "  make build          - Build Docker images"
	@echo "  make import-data    - Import database dump into PostgreSQL"
	@echo "  make db-shell       - Open PostgreSQL shell"
	@echo "  make reset          - Reset database (drop volumes and reimport)"
	@echo "  make generate-dump  - Generate database dump from Python scripts"

install:
	npm install

dev:
	docker compose up

stop:
	docker compose down

build:
	docker compose build

import-data:
	@if [ ! -f data/pshrimp.dump.sql ]; then \
		echo "Error: data/pshrimp.dump.sql not found!"; \
		echo "Run 'make generate-dump' first to create the database dump."; \
		exit 1; \
	fi
	@echo "Importing database dump..."
	cat data/pshrimp.dump.sql | docker compose exec -T postgres psql -U pshrimp -d indexphonemica
	@echo "Database import complete!"

db-shell:
	docker compose exec postgres psql -U pshrimp -d indexphonemica

reset:
	@echo "Stopping services and removing volumes..."
	docker compose down -v
	@echo "Starting PostgreSQL..."
	docker compose up -d postgres
	@echo "Waiting for PostgreSQL to be ready..."
	sleep 5
	@echo "Importing data..."
	$(MAKE) import-data
	@echo "Reset complete!"

generate-dump:
	@echo "Generating database dump from Python scripts..."
	@echo "This requires Python 3 and will install dependencies locally."
	@echo ""
	@echo "Starting PostgreSQL container..."
	docker compose up -d postgres
	@echo "Waiting for PostgreSQL to be ready..."
	sleep 5
	@echo ""
	@echo "Running Python import scripts in Docker container..."
	docker run --rm \
		--network pshrimp-network \
		-v $$(pwd)/data:/data \
		-v $$(pwd)/packages/scripts:/scripts \
		-v glottolog-cache:/glottolog \
		-e DATABASE_URL=postgresql://pshrimp:postgres@postgres:5432/indexphonemica \
		-e GLOTTOLOG_PATH=/glottolog \
		-w /data \
		python:3.11-slim sh -c " \
			pip install -q -r requirements.txt && \
			echo 'Initializing database schema...' && \
			python3 features_v0.1/init_db.py && \
			echo 'Building SQL data...' && \
			python3 build_sql.py && \
			echo 'Importing features...' && \
			python3 features_v0.1/import_features.py && \
			echo 'Data import complete!' \
		"
	@echo ""
	@echo "Dumping database to data/pshrimp.dump.sql..."
	docker compose exec -T postgres pg_dump -U pshrimp indexphonemica > data/pshrimp.dump.sql
	@echo "Database dump generated successfully!"
	@echo "File size: $$(du -h data/pshrimp.dump.sql | cut -f1)"
