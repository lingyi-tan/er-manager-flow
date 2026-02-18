resource "google_cloud_run_v2_service" "backend" {
  name     = var.cloud_run_backend_service
  location = var.gcp_location
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.cloudrun_backend_sa.id

    containers {
      image = "${google_artifact_registry_repository.backend_repo.registry_uri}/${var.cloud_run_backend_service}:latest"
      ports {
        container_port = 8000
      }

      # Environment variables
      env { 
        name = "GOOGLE_CLOUD_PROJECT" 
        value = var.project_id[terraform.workspace] 
      }

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
      }
    }
    
    scaling {
      max_instance_count = 1
    }
  }

  lifecycle {
    # Allows Cloud Build to update the image without TF reverting it
    ignore_changes = [
      template[0].containers[0].image,
    ]
  }
}
