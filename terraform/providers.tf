terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 5.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 6.0"
    }
    random = {
      source = "hashicorp/random"
      version = ">= 2.3.0"
    }
  }
}

provider "google" {
  project = var.project_id[terraform.workspace]
}

provider "google-beta" {
  project = var.project_id[terraform.workspace]
}