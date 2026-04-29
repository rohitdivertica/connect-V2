# =============================================================================
# connect - Terraform versions + backend
# =============================================================================
# State lives in a shared GCS bucket. The bucket name is fixed across all
# VerifyYou infra; the `prefix` varies per env and is passed via
# `envs/<env>.tfbackend`, e.g.
#
#   terraform init -reconfigure -backend-config=envs/dev.tfbackend
#
# We use a partial backend config here (no bucket/prefix) so the same root
# can target dev and prod without edits.
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  backend "gcs" {}
}
