# =============================================================================
# backend-cloud-run
# =============================================================================
# Cloud Run v2 service + service account + IAM. The key trick: we `ignore_changes`
# on the container image so Terraform owns the SHAPE of the service (CPU, memory,
# env, scaling, identity) and Cloud Build owns the ACTUAL IMAGE ROLLOUT.
#
# Flow:
#   1. `terraform apply` creates the service with a placeholder "hello" image.
#   2. Cloud Build runs `gcloud run deploy --image <tag>` on every trigger run.
#   3. Terraform never fights over the image tag.
# =============================================================================

# Dedicated runtime identity for the service.
resource "google_service_account" "runtime" {
  account_id   = "${var.name_prefix}-be"
  display_name = "${var.name_prefix} backend runtime"
  project      = var.gcp_project_id
}

resource "google_cloud_run_v2_service" "this" {
  name     = var.service_name
  location = var.gcp_region
  project  = var.gcp_project_id

  ingress = "INGRESS_TRAFFIC_ALL"
  labels  = var.labels

  template {
    service_account = google_service_account.runtime.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    max_instance_request_concurrency = var.concurrency

    containers {
      image = var.placeholder_image

      resources {
        limits = {
          cpu    = var.cpu
          memory = var.memory
        }
        cpu_idle          = true
        startup_cpu_boost = true
      }

      dynamic "env" {
        for_each = var.env_vars
        content {
          name  = env.key
          value = env.value
        }
      }

      ports {
        container_port = 8080
      }

      startup_probe {
        initial_delay_seconds = 2
        period_seconds        = 5
        timeout_seconds       = 3
        failure_threshold     = 6
        tcp_socket {
          port = 8080
        }
      }
    }
  }

  lifecycle {
    # Cloud Build owns the image tag. Do not fight it.
    ignore_changes = [
      template[0].containers[0].image,
      client,
      client_version,
    ]
  }
}

# Public invoker (optional).
resource "google_cloud_run_v2_service_iam_member" "public" {
  count    = var.allow_unauthenticated ? 1 : 0
  project  = var.gcp_project_id
  location = google_cloud_run_v2_service.this.location
  name     = google_cloud_run_v2_service.this.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
