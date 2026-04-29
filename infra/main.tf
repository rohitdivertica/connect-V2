# =============================================================================
# connect - root module
# =============================================================================
# Composes the per-resource modules. Toggle backend/frontend via the
# template; everything downstream of here is wired through modules so that
# swapping providers (GCP ↔ AWS) is a module swap, not a rewrite.
# =============================================================================

locals {
  # Resources derived from project + env, used in several places.
  name_prefix = "${var.project_slug}-${var.env}"

  common_labels = {
    project     = var.project_slug
    environment = var.env
    managed-by  = "terraform"
  }
}

# ---------------------------------------------------------------------------
# Backend: Cloud Run service
# ---------------------------------------------------------------------------
module "backend" {
  source = "./modules/backend-cloud-run"

  name_prefix                = local.name_prefix
  gcp_project_id             = var.gcp_project_id
  gcp_region                 = var.gcp_region
  artifact_registry_project  = var.artifact_registry_project_id
  artifact_registry_location = var.artifact_registry_location
  artifact_registry_repo     = var.artifact_registry_repo
  service_name               = "${local.name_prefix}-backend"
  cpu                        = var.cloud_run_cpu
  memory                     = var.cloud_run_memory
  min_instances              = var.cloud_run_min_instances
  max_instances              = var.cloud_run_max_instances
  concurrency                = var.cloud_run_concurrency
  env_vars = merge({
    ENVIRONMENT    = var.env
    SERVICE_NAME   = "${local.name_prefix}-backend"
    GCP_PROJECT_ID = var.gcp_project_id
    GCP_REGION     = var.gcp_region
  }, var.backend_env_vars)
  allow_unauthenticated = var.backend_allow_unauthenticated
  labels                = local.common_labels
}

module "cloudbuild_backend" {
  source = "./modules/cloudbuild-backend"
  providers = {
    google      = google.cloudbuild
    google-beta = google-beta.cloudbuild
  }

  name                            = "${local.name_prefix}-backend"
  description                     = "connect backend - ${var.env}"
  cloud_build_project_id          = var.cloud_build_project_id
  cloud_build_connection          = var.cloud_build_connection
  cloud_build_connection_location = var.cloud_build_connection_location
  github_org                      = var.github_org
  github_repo                     = var.github_repo
  env                             = var.env

  # What the build needs to know to push + deploy.
  target_project_id          = var.gcp_project_id
  target_region              = var.gcp_region
  target_service_name        = module.backend.service_name
  artifact_registry_project  = var.artifact_registry_project_id
  artifact_registry_location = var.artifact_registry_location
  artifact_registry_repo     = var.artifact_registry_repo

  labels = local.common_labels
}

# ---------------------------------------------------------------------------
# Frontend: GCS bucket + Cloud CDN
# ---------------------------------------------------------------------------
module "frontend" {
  source = "./modules/frontend-cdn"

  name_prefix    = local.name_prefix
  gcp_project_id = var.gcp_project_id
  gcp_region     = var.gcp_region
  bucket_name    = "${local.name_prefix}-frontend"
  custom_domain  = var.frontend_domain
  labels         = local.common_labels
}

module "cloudbuild_frontend" {
  source = "./modules/cloudbuild-frontend"
  providers = {
    google      = google.cloudbuild
    google-beta = google-beta.cloudbuild
  }

  name                            = "${local.name_prefix}-frontend"
  description                     = "connect frontend - ${var.env}"
  cloud_build_project_id          = var.cloud_build_project_id
  cloud_build_connection          = var.cloud_build_connection
  cloud_build_connection_location = var.cloud_build_connection_location
  github_org                      = var.github_org
  github_repo                     = var.github_repo
  env                             = var.env

  target_project_id = var.gcp_project_id
  target_bucket     = module.frontend.bucket_name
  target_url_map    = module.frontend.url_map_name

  labels = local.common_labels
}
