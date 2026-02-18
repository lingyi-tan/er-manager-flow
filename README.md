
# Ikigai Project

This is a WIP and not deployable as is.


## Project Structure

This repository is organized into several key components:

- **`ADK-agents/`**: Contains AI agents built using Google's Agent Development Kit (ADK). These agents are designed to handle complex tasks and integrate with the Vertex AI platform. Will be deployed on Agent Engine.
  - `agent_a/` and `agent_b/`: Specific agent implementations with their sub-agents.
- **`frontend/`**: A web application built with **React**, **TypeScript**, and **Vite**. It follows a component-driven architecture and uses Tailwind CSS for styling.
- **`REST-backend/`**: An API service built with **FastAPI** and **Python**. It handles core business logic, Firestore integrations etc, and serves as the backend for the frontend application.
- **`terraform/`**: Infrastructure as Code (IaC) using **Terraform** to manage Google Cloud Platform resources, including Cloud Run, Cloud SQL, VPC, and networking.
- **`legacy/`**: Contains previous versions of the application, including an Apps Script project and an earlier React/Python implementation.

## Deploying
```bash
gcloud config set project YOUR_PROJECT_ID
gcloud auth application-default login
export PROJECT_ID="$(gcloud config get-value project)"
export REGION="us-central1"

# Create Terraform bucket
gcloud storage buckets create gs://${PROJECT_ID}-monorepo-terraform-state --location=${REGION}

cd terraform

Make sure all variable are up to date. Remember the terraform state backend in main.tf

# Initialize Terraform
terraform init

# Plan and apply the changes.
# You will be prompted to confirm the resource creation.
terraform workspace select -or-create dev
terraform plan
terraform apply
```

IMPORTANT, if run terraform init in a new project, the terraform will fail for Cloud Run, because of the container image not being available yet.
In that case, run Terraform, build the image manually per repo, using the below command with the output from Terraform, then run Terraform again.

```bash
export IMAGE_PATH="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${SERVICE}:latest"

gcloud builds submit --tag ${IMAGE_PATH}
```

## Proxy
To access a Cloud Run service via a local proxy, you can run the command gcloud run services proxy "servicename".
This allows you to access the service running in Cloud Run as if it were running locally on your machine.

```bash
gcloud run services proxy ikigai-backend --region $REGION
gcloud run services proxy ikigai-frontend --region $REGION
```