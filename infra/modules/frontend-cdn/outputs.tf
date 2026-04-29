output "bucket_name" {
  value = google_storage_bucket.site.name
}

output "url_map_name" {
  value = google_compute_url_map.site.name
}

output "external_ip" {
  value = google_compute_global_address.site.address
}
