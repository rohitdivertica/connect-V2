# =============================================================================
# connect - variables
# =============================================================================

# ---------------------------------------------------------------------------
# Core
# ---------------------------------------------------------------------------
variable "env" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
}

variable "project_slug" {
  description = "Stable slug used to name resources"
  type        = string
  default     = "connect"
}
variable "gcp_project_id" {
  description = "GCP project running the service"
  type        = string
}

variable "gcp_region" {
  description = "Primary GCP region"
  type        = string
  default     = "us-central1"
}

# ---------------------------------------------------------------------------
# Cloud Build / Artifact Registry (lives in the infra project)
# ---------------------------------------------------------------------------
variable "cloud_build_project_id" {
  description = "GCP project hosting Cloud Build triggers and Artifact Registry"
  type        = string
  default     = "infra-487621"
}

variable "cloud_build_connection" {
  description = "Cloud Build 2nd-gen repo connection name"
  type        = string
  default     = "gh"
}

variable "cloud_build_connection_location" {
  description = "Cloud Build connection region"
  type        = string
  default     = "us-central1"
}

variable "github_org" {
  description = "GitHub org that owns the repo"
  type        = string
  default     = "VerifyYou"
}

variable "github_repo" {
  description = "GitHub repo name connected to Cloud Build"
  type        = string
}

variable "artifact_registry_project_id" {
  description = "GCP project hosting Artifact Registry"
  type        = string
  default     = "infra-487621"
}

variable "artifact_registry_location" {
  description = "Artifact Registry location"
  type        = string
  default     = "us-central1"
}

variable "artifact_registry_repo" {
  description = "Artifact Registry repo name"
  type        = string
  default     = "services"
}

# ---------------------------------------------------------------------------
# Cloud Run sizing (backend)
# ---------------------------------------------------------------------------
variable "cloud_run_cpu" {
  description = "Cloud Run CPU"
  type        = string
  default     = "1"
}

variable "cloud_run_memory" {
  description = "Cloud Run memory"
  type        = string
  default     = "512Mi"
}

variable "cloud_run_min_instances" {
  description = "Minimum warm Cloud Run instances"
  type        = number
  default     = 0
}

variable "cloud_run_max_instances" {
  description = "Maximum Cloud Run instances"
  type        = number
  default     = 10
}

variable "cloud_run_concurrency" {
  description = "Max concurrent requests per instance"
  type        = number
  default     = 80
}

variable "backend_env_vars" {
  description = "Extra env vars to set on the Cloud Run service"
  type        = map(string)
  default     = {}
}

variable "backend_allow_unauthenticated" {
  description = "Grant roles/run.invoker to allUsers"
  type        = bool
  default     = true
}

variable "backend_domain" {
  description = "Optional custom domain for the backend"
  type        = string
  default     = ""
}

# ---------------------------------------------------------------------------
# Frontend CDN
# ---------------------------------------------------------------------------
variable "frontend_domain" {
  description = "Optional custom domain for the frontend CDN"
  type        = string
  default     = ""
}
