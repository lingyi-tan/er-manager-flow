output "project_id" {
  description = "The ID of the Google Cloud project."
  value       = data.google_project.project.project_id
}

output "cloudrun_sas" {
  description = "Cloud Run service accounts"
  value       = { for name, sa in google_service_account.cloudrun_sa : name => sa.email }
}

output "artifact_repos" {
  description = "Artifact Registry repositories"
  value       = { for name, repo in google_artifact_registry_repository.cloudrun_repo : name => repo.repository_id }
}

output "region" {
  description = "Region"
  value       = var.gcp_location
}