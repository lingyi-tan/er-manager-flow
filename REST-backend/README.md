# REST Backend service

## Getting started

### Configure Your Local Environment
#### Install Dependencies:
Use Poetry to install the required packages.
```bash
poetry config virtualenvs.in-project true
poetry install
```

#### Configure gcloud:
Log in and set your project details.
```bash
gcloud auth application-default login
gcloud config set project <your-gcp-project-id>
gcloud auth application-default set-quota-project <your-gcp-project-id>
```

Optionally check your logged in account.
```bash
gcloud auth list
```

#### Create Environment File:
Create a `.env` file in the project root by copying the example file.

```bash
cp .env.example .env
```

### Run the Application

#### Start the Server:
This command starts the FastAPI server with auto-reloading.
```bash
poetry run uvicorn src.main:app --reload
```
The server will be available at `http://127.0.0.1:8000`.


**API Documentation (Swagger):**
For detailed information about all REST endpoints and to try them out interactively, access the Swagger UI:
- **URL:** `http://127.0.0.1:8000/docs`


### Development

#### Linting

This project uses `ruff` for linting and formatting.

-   **Check for linting errors**:
    ```bash
    poetry run ruff check src
    ```
-   **Check for formatting errors**:
    ```bash
    poetry run ruff format --check src
    ```
-   **Fix import sorting errors**:
    ```bash
    poetry run ruff check --select I --fix
    ```
-   **Oneliner to fix all the things**:
    ```bash
    poetry run ruff check src --fix && poetry run ruff format src && poetry run ruff check --select I --fix
    ```

#### Run Tests:
```bash
poetry run pytest
```

## Project Patterns

### API Structure
- **Versioning**: All API endpoints are versioned. Routers should be defined in `src/api/v1/` and included in `src/main.py` using a prefix (e.g., `app.include_router(router, prefix="/api/v1")`).
- **Modularity**: Logic is separated into:
    - `src/api/`: Endpoint definitions.
    - `src/core/`: Shared Pydantic models and core business logic.
    - `src/utils/`: Utilities (e.g., Firestore client).

### Dependency Injection (DI)
We use FastAPI's `Depends` mechanism for dependency injection. This promotes decoupling and makes the code more testable.

#### Injecting Dependencies
Define a provider function in `src/utils/` or `src/core/` depending on the functionality, and use it in your route:
```python
# src/api/v1/feature.py
from src.utils.firestore import get_firestore_client

@router.get("/items")
async def read_items(db = Depends(get_firestore_client)):
    return await db.collection("items").get()
```

#### Mocking Dependencies in Tests
To test endpoints without hitting real services (like Firestore), override the dependency in your test suite using `app.dependency_overrides`.

```python
# tests/test_feature.py
from src.main import app
from src.utils.firestore import get_firestore_client

async def test_read_items(client):
    # Define a mock or fake implementation
    async def mock_get_db():
        return MockFirestoreClient()

    # Apply the override
    app.dependency_overrides[get_firestore_client] = mock_get_db
    
    response = await client.get("/api/v1/items")
    assert response.status_code == 200
    
    # Clean up (usually handled in conftest.py)
    app.dependency_overrides.clear()
```

The `client` fixture in `tests/conftest.py` is configured to clear `dependency_overrides` after each test to ensure isolation.

#### Typechecking
A vscode workspace settings file is included in the repo, if you don't use vscode, ensure you use at least typeCheckingMode basic.
