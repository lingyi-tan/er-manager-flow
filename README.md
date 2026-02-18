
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
export LOCATiON=

# Create Terraform bucket
gcloud storage buckets create gs://${PROJECT_ID}-REST-backend-terraform-state --location=${LOCATION}

cd terraform

Make sure all variable are up to date. Remember the terraform state backend in main.tf

# Initialize Terraform
terraform init

# Plan and apply the changes.
# You will be prompted to confirm the resource creation.
terraform workspace select test
terraform plan
terraform apply
```