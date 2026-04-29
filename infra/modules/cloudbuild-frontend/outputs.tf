output "trigger_id" {
  value = google_cloudbuild_trigger.this.trigger_id
}

output "trigger_name" {
  value = google_cloudbuild_trigger.this.name
}

output "builder_service_account_email" {
  value = google_service_account.builder.email
}
