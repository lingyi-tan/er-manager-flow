.PHONY: run backend frontend test install clean

install:
	@echo "Installing backend dependencies..."
	cd REST-backend && uv sync
	@echo "Installing frontend dependencies..."
	cd frontend && npm install

backend:
	@echo "Starting backend..."
	cd REST-backend && uv run uvicorn src.main:app --host 0.0.0.0 --port 8080 --reload

frontend:
	@echo "Starting frontend..."
	cd frontend && npm run dev

run:
	@echo "Starting both services..."
	make -j 2 backend frontend

test:
	@echo "Running backend tests..."
	cd REST-backend && uv run pytest

clean:
	@echo "Cleaning up..."
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +
	find . -type d -name ".ruff_cache" -exec rm -rf {} +
