variable "project_id" {
  description = "The ID of the Google Cloud project."
  type        = string
  default = {
    prod = "my_production_project_id"
    test  = "my_development_project_id"
  }
}

variable "gcp_location" {
  description = "The GCP location"
  type        = string
  default     = "CHANGE_ME"
}

variable "cloud_run_backend_service" {
  description = "cloud run backend service name."
  type        = string
  default     = "CHANGE_ME"
}

variable "cloud_run_sa_name" {
  description = "cloud run sa name."
  type        = string
  default     = "CHANGE_ME"
}