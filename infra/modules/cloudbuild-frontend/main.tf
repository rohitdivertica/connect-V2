# =============================================================================
# cloudbuild-frontend
# =============================================================================
# Manual trigger for the frontend. Builds, rsyncs to GCS, invalidates CDN cache.
# =============================================================================

resource "google_service_account" "builder" {
  account_id   = replace("${var.name}-cb", "/[^a-z0-9-]/", "-")
  display_name = "Cloud Build runner for ${var.name}"
  project      = var.cloud_build_project_id
}

# Write to the site bucket.
resource "google_storage_bucket_iam_member" "bucket_writer" {
  bucket = var.target_bucket
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.builder.email}"
}

# Invalidate CDN cache on the URL map.
resource "google_project_iam_member" "cdn_admin" {
  project = var.target_project_id
  role    = "roles/compute.loadBalancerAdmin"
  member  = "serviceAccount:${google_service_account.builder.email}"
}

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
  name              = replace("${var.github_org}-${var.github_repo}-fe", "/[^a-zA-Z0-9-_]/", "-")
  parent_connection = local.cloudbuild_connection_id
  remote_uri        = "https://github.com/${var.github_org}/${var.github_repo}.git"
}

resource "google_cloudbuild_trigger" "this" {
  name            = "${var.name}-${var.env}"
  description     = var.description
  project         = var.cloud_build_project_id
  location        = var.cloud_build_connection_location
  service_account = google_service_account.builder.id
  filename        = "cloudbuild-frontend.yaml"

  repository_event_config {
    repository = google_cloudbuildv2_repository.this.id
  }

  substitutions = {
    _ENV            = var.env
    _TARGET_BUCKET  = var.target_bucket
    _TARGET_URL_MAP = var.target_url_map
    _TARGET_PROJECT = var.target_project_id
  }

  include_build_logs = "INCLUDE_BUILD_LOGS_WITH_STATUS"
  tags               = [for k, v in var.labels : "${k}-${v}"]

  depends_on = [
    google_storage_bucket_iam_member.bucket_writer,
    google_project_iam_member.cdn_admin,
    google_project_iam_member.log_writer,
  ]
}
