# =============================================================================
# connect - outputs
# =============================================================================
output "backend_service_name" {
  description = "Cloud Run service name"
  value       = module.backend.service_name
}

output "backend_url" {
  description = "Cloud Run default URL"
  value       = module.backend.url
}

output "backend_cloudbuild_trigger_id" {
  description = "Cloud Build trigger ID for the backend"
  value       = module.cloudbuild_backend.trigger_id
}
output "frontend_bucket_name" {
  description = "GCS bucket hosting the built frontend"
  value       = module.frontend.bucket_name
}

output "frontend_ip" {
  description = "Global forwarding rule IP for the CDN"
  value       = module.frontend.external_ip
}

output "frontend_cloudbuild_trigger_id" {
  description = "Cloud Build trigger ID for the frontend"
  value       = module.cloudbuild_frontend.trigger_id
}
