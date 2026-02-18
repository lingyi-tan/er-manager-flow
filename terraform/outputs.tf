output "project_id" {
  description = "The ID of the Google Cloud project."
  value       = data.google_project.project.project_id
}

output "cloudrun_backend_sa" {
  description = "Cloud Run backend SA"
  value       = google_service_account.cloudrun_backend_sa.account_id
}

output "artifact_repo" {
  description = "Docker repo"
  value       = google_artifact_registry_repository.backend_repo.repository_id
}

output "region" {
  description = "Region"
  value       = var.gcp_location
}