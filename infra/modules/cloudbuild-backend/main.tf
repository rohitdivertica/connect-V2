# =============================================================================
# cloudbuild-backend
# =============================================================================
# Manual Cloud Build trigger for the backend. No branch filter yet — fired from
# the GCP console "Run" button. Uses a dedicated service account with the
# minimum IAM to build, push, and `gcloud run deploy` the target service.
#
# When the company adopts a branch strategy, add a `push { branch = "main" }`
# block here (and ditch the `source_to_build` stanza).
# =============================================================================

resource "google_service_account" "builder" {
  account_id   = replace("${var.name}-cb", "/[^a-z0-9-]/", "-")
  display_name = "Cloud Build runner for ${var.name}"
  project      = var.cloud_build_project_id
}

# Push + pull images in Artifact Registry.
resource "google_artifact_registry_repository_iam_member" "ar_writer" {
  project    = var.artifact_registry_project
  location   = var.artifact_registry_location
  repository = var.artifact_registry_repo
  role       = "roles/artifactregistry.writer"
  member     = "serviceAccount:${google_service_account.builder.email}"
}

# Deploy new revisions to the target Cloud Run service.
resource "google_project_iam_member" "run_admin" {
  project = var.target_project_id
  role    = "roles/run.admin"
  member  = "serviceAccount:${google_service_account.builder.email}"
}

# Needed so Cloud Build can actAs the Cloud Run runtime SA.
resource "google_project_iam_member" "sa_user" {
  project = var.target_project_id
  role    = "roles/iam.serviceAccountUser"
  member  = "serviceAccount:${google_service_account.builder.email}"
}

# Cloud Build logs.
resource "google_project_iam_member" "log_writer" {
  project = var.cloud_build_project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.builder.email}"
}

# The Cloud Build 2nd-gen connection (e.g. "gh") is bootstrapped manually in
# the infra project once and shared across every VerifyYou service. There's no
# data source for it in the google provider, so we reference it by its fully-
# qualified resource path.
locals {
  cloudbuild_connection_id = "projects/${var.cloud_build_project_id}/locations/${var.cloud_build_connection_location}/connections/${var.cloud_build_connection}"
}

resource "google_cloudbuildv2_repository" "this" {
  project           = var.cloud_build_project_id
  location          = var.cloud_build_connection_location
  name              = replace("${var.github_org}-${var.github_repo}", "/[^a-zA-Z0-9-_]/", "-")
  parent_connection = local.cloudbuild_connection_id
  remote_uri        = "https://github.com/${var.github_org}/${var.github_repo}.git"
}

resource "google_cloudbuild_trigger" "this" {
  name            = "${var.name}-${var.env}"
  description     = var.description
  project         = var.cloud_build_project_id
  location        = var.cloud_build_connection_location
  service_account = google_service_account.builder.id
  filename        = "cloudbuild-backend.yaml"

  # No push filter — manual runs only. Leaving `source_to_build` unset means
  # a "Run trigger" from the UI will prompt for a ref.
  repository_event_config {
    repository = google_cloudbuildv2_repository.this.id
  }

  substitutions = {
    _ENV            = var.env
    _SERVICE_NAME   = var.target_service_name
    _TARGET_PROJECT = var.target_project_id
    _TARGET_REGION  = var.target_region
    _AR_PROJECT     = var.artifact_registry_project
    _AR_LOCATION    = var.artifact_registry_location
    _AR_REPO        = var.artifact_registry_repo
  }

  include_build_logs = "INCLUDE_BUILD_LOGS_WITH_STATUS"

  tags = [for k, v in var.labels : "${k}-${v}"]

  depends_on = [
    google_artifact_registry_repository_iam_member.ar_writer,
    google_project_iam_member.run_admin,
    google_project_iam_member.sa_user,
    google_project_iam_member.log_writer,
  ]
}
