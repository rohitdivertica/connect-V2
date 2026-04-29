# =============================================================================
# connect - providers
# =============================================================================
# Two projects are in play:
#   * var.gcp_project_id        - where the service runs (backend + frontend)
#   * var.cloud_build_project_id - where Cloud Build triggers + Artifact
#                                  Registry live. Aliased as `google.cloudbuild`.
#
# Cloud Build modules use the aliased provider; everything else uses default.
# =============================================================================

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

provider "google-beta" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

provider "google" {
  alias   = "cloudbuild"
  project = var.cloud_build_project_id
  region  = var.cloud_build_connection_location
}

provider "google-beta" {
  alias   = "cloudbuild"
  project = var.cloud_build_project_id
  region  = var.cloud_build_connection_location
}
