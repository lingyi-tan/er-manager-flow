# Data source to get information about the specified project.
# This acts as a validation step. If the project doesn't exist or
# you don't have permissions to access it, Terraform will return an error.
data "google_project" "project" {
  project_id = var.project_id[terraform.workspace]
}

terraform {
  backend "gcs" {
    bucket = "ikigai-dev-376122-monorepo-terraform-state"
    prefix = "dev"
  }
}

locals {
  default_compute_sa = "${data.google_project.project.number}-compute@developer.gserviceaccount.com"
}

# Service accounts
resource "google_service_account" "cloudrun_sa" {
  for_each     = var.cloud_run_services_config
  account_id   = each.value.sa_name
  create_ignore_already_exists = true
}

# Repos
resource "google_artifact_registry_repository" "cloudrun_repo" {
  for_each      = var.cloud_run_services_config
  location      = var.gcp_location
  repository_id = "${each.key}-repo"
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

# -------------- PERMISSIONS cloudrun_sa -------------- #

locals {
  cloudrun_sa_roles = [
    "roles/logging.logWriter",
    "roles/artifactregistry.writer",
    "roles/run.admin",
    "roles/iam.serviceAccountUser"
  ]
  
  # Flatten service account and roles for a single loop
  sa_role_pairs = flatten([
    for sa_name, sa_resource in google_service_account.cloudrun_sa : [
      for role in local.cloudrun_sa_roles : {
        sa_name = sa_name
        email   = sa_resource.email
        role    = role
      }
    ]
  ])
}

resource "google_project_iam_member" "cloudrun_sa_permissions" {
  for_each = {
    for pair in local.sa_role_pairs : "${pair.sa_name}-${pair.role}" => pair
  }

  project = data.google_project.project.project_id
  role    = each.value.role
  member  = "serviceAccount:${each.value.email}"

  depends_on = [
    google_project_service.artifact_registry,
    google_project_service.run
  ]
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

resource "google_project_iam_member" "compute_sa_run_developer" {
  project = data.google_project.project.project_id
  role    = "roles/run.developer"
  member  = "serviceAccount:${local.default_compute_sa}"
}

resource "google_project_iam_member" "compute_sa_service_acount_user" {
  project = data.google_project.project.project_id
  role    = "roles/iam.serviceAccountUser"
  member  = "serviceAccount:${local.default_compute_sa}"
}
