variable "project_id" {
  description = "The ID of the Google Cloud project."
  type        = map(string)
  default = {
    dev  = "ikigai-dev-376122"
  }
}

variable "gcp_location" {
  description = "The GCP location"
  type        = string
  default     = "us-central1"
}

variable "cloud_run_services_config" {
  description = "Map of Cloud Run service names and their configuration."
  type = map(object({
    sa_name = string
  }))
  default = {
    "ikigai-backend" = {
      sa_name = "ikigai-backend-sa"
    },
    "ikigai-frontend" = {
      sa_name = "ikigai-frontend-sa"
    }
  }
}

variable "github_org" {
  description = "github org"
  type        = string
  default     = "cloud-gtm"
}

variable "github_repos" {
  description = "github repos"
  type = list(string)
  default = [
    "ikigai-monorepo",
  ]
}