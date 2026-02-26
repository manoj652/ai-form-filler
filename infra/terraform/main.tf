terraform {
  required_version = ">= 1.0"
  required_providers {
    google = { source = "hashicorp/google", version = "~> 5.0" }
  }
}

variable "project_id" { type = string }
variable "region" { type = string; default = "us-central1" }

resource "google_project_service" "apis" {
  for_each = toset(["run.googleapis.com", "artifactregistry.googleapis.com", "aiplatform.googleapis.com", "firestore.googleapis.com"])
  project = var.project_id
  service = each.value
}

resource "google_firestore_database" "db" {
  project = var.project_id
  location_id = var.region
  type = "FIRESTORE_NATIVE"
}

resource "google_artifact_registry_repository" "repo" {
  project  = var.project_id
  location = var.region
  repository_id = "ai-form-filler"
  format   = "DOCKER"
}

resource "google_cloudrun_service" "service" {
  project  = var.project_id
  location = var.region
  name     = "ai-form-filler"

  template {
    spec {
      containers {
        image = "us-central1-docker.pkg.dev/${var.project_id}/ai-form-filler/ai-form-filler:latest"
      }
    }
  }
}

data "google_iam_policy" "noauth" {
  binding { role = "roles/run.invoker"; members = ["allUsers"] }
}

resource "google_cloudrun_service_iam_policy" "noauth" {
  location    = google_cloudrun_service.service.location
  project    = google_cloudrun_service.service.project
  service    = google_cloudrun_service.service.name
  policy_data = data.google_iam_policy.noauth.policy_data
}

output "url" { value = google_cloudrun_service.service.status[0].url }
