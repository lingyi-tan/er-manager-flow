# ADK agents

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

### Run an agent
In the root folder
```bash
poetry run adk web
```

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

## Deploying
```bash
PROJECT_ID=my-project-id
LOCATION_ID=us-central1

poetry run adk deploy agent_engine \
        --project=$PROJECT_ID \
        --region=$LOCATION_ID \
        --display_name="agent-A" \
        agent-A
```
