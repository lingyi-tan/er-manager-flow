# Data source to get information about the specified project.
# This acts as a validation step. If the project doesn't exist or
# you don't have permissions to access it, Terraform will return an error.
data "google_project" "project" {
  project_id = var.project_id
}

terraform {
    backend "gcs" { 
      bucket  = "terraform-state-folder" # Change this
      prefix  = "test"
    }
}

locals {
  default_compute_sa = "${data.google_project.project.number}-compute@developer.gserviceaccount.com"
}


resource "google_service_account" "cloudrun_backend_sa" {
  account_id   = var.cloud_run_sa_name
  create_ignore_already_exists = true
}

resource "google_artifact_registry_repository" "backend_repo" {
  location      = var.gcp_location
  repository_id = "${var.cloud_run_backend_service}-repo"
  format        = "DOCKER"
}

# Enable APIs.
resource "google_project_service" "cloud_compute_engine" {
  project            = data.google_project.project.project_id
  service            = "compute.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloud_trace" {
  project            = data.google_project.project.project_id
  service            = "cloudtrace.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "run" {
  project            = data.google_project.project.project_id
  service            = "run.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloud_build" {
  project            = data.google_project.project.project_id
  service            = "cloudbuild.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "artifact_registry" {
  project            = data.google_project.project.project_id
  service            = "artifactregistry.googleapis.com"
  disable_on_destroy = false
}

# -------------- PERMISSIONS cloudrun_backend_sa -------------- #

resource "google_project_iam_member" "backend_sa_logwriter" {
  project = data.google_project.project.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.cloudrun_backend_sa.email}"
}

resource "google_project_iam_member" "backend_sa_artifact_writer" {
  project = data.google_project.project.project_id
  role    = "roles/artifactregistry.writer"
  member  = "serviceAccount:${google_service_account.cloudrun_backend_sa.email}"
  
  depends_on = [google_project_service.artifact_registry]
}

resource "google_project_iam_member" "backend_sa_run_admin" {
  project = data.google_project.project.project_id
  role    = "roles/run.admin"
  member  = "serviceAccount:${google_service_account.cloudrun_backend_sa.email}"

  depends_on = [google_project_service.run]
}

resource "google_project_iam_member" "backend_sa_service_account_user" {
  project = data.google_project.project.project_id
  role    = "roles/iam.serviceAccountUser"
  member  = "serviceAccount:${google_service_account.cloudrun_backend_sa.email}"
}

# -------------- PERMISSIONS default_compute_sa -------------- #

resource "google_project_iam_member" "compute_storage_object_viewer" {
  project = data.google_project.project.project_id
  role    = "roles/storage.objectViewer"
  member  = "serviceAccount:${local.default_compute_sa}"
}

resource "google_project_iam_member" "compute_artifact_registry_write" {
  project = data.google_project.project.project_id
  role    = "roles/artifactregistry.writer"
  member  = "serviceAccount:${local.default_compute_sa}"
}

resource "google_project_iam_member" "compute_sa_logwriter" {
  project = data.google_project.project.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${local.default_compute_sa}"
}