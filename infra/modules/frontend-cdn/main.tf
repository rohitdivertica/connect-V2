# =============================================================================
# frontend-cdn
# =============================================================================
# Static frontend hosting via:
#   GCS bucket (static website) → backend bucket w/ CDN → URL map → HTTPS proxy
#   → global forwarding rule → public IP
#
# Cloud Build rsyncs built files into the bucket and invalidates the CDN cache.
# Terraform never touches the object contents.
# =============================================================================

resource "google_storage_bucket" "site" {
  name     = var.bucket_name
  project  = var.gcp_project_id
  location = "US"

  uniform_bucket_level_access = true
  force_destroy               = false

  website {
    main_page_suffix = "index.html"
    not_found_page   = "index.html" # SPA fallback
  }

  cors {
    origin          = ["*"]
    method          = ["GET", "HEAD", "OPTIONS"]
    response_header = ["*"]
    max_age_seconds = 3600
  }

  labels = var.labels
}

# Public read — required for a public site bucket.
resource "google_storage_bucket_iam_member" "public_read" {
  bucket = google_storage_bucket.site.name
  role   = "roles/storage.objectViewer"
  member = "allUsers"
}

resource "google_compute_backend_bucket" "site" {
  name        = "${var.name_prefix}-frontend-bb"
  project     = var.gcp_project_id
  bucket_name = google_storage_bucket.site.name
  enable_cdn  = true

  cdn_policy {
    cache_mode        = "CACHE_ALL_STATIC"
    client_ttl        = 3600
    default_ttl       = 3600
    max_ttl           = 86400
    negative_caching  = true
    serve_while_stale = 86400
  }
}

resource "google_compute_url_map" "site" {
  name            = "${var.name_prefix}-frontend-urlmap"
  project         = var.gcp_project_id
  default_service = google_compute_backend_bucket.site.id
}

# Managed cert only if a custom domain is supplied.
resource "google_compute_managed_ssl_certificate" "site" {
  count = var.custom_domain == "" ? 0 : 1

  name    = "${var.name_prefix}-frontend-cert"
  project = var.gcp_project_id

  managed {
    domains = [var.custom_domain]
  }
}

resource "google_compute_target_https_proxy" "site" {
  count = var.custom_domain == "" ? 0 : 1

  name             = "${var.name_prefix}-frontend-https"
  project          = var.gcp_project_id
  url_map          = google_compute_url_map.site.id
  ssl_certificates = [google_compute_managed_ssl_certificate.site[0].id]
}

resource "google_compute_target_http_proxy" "site" {
  name    = "${var.name_prefix}-frontend-http"
  project = var.gcp_project_id
  url_map = google_compute_url_map.site.id
}

resource "google_compute_global_address" "site" {
  name    = "${var.name_prefix}-frontend-ip"
  project = var.gcp_project_id
}

resource "google_compute_global_forwarding_rule" "http" {
  name       = "${var.name_prefix}-frontend-fr-http"
  project    = var.gcp_project_id
  target     = google_compute_target_http_proxy.site.id
  port_range = "80"
  ip_address = google_compute_global_address.site.address
}

resource "google_compute_global_forwarding_rule" "https" {
  count = var.custom_domain == "" ? 0 : 1

  name       = "${var.name_prefix}-frontend-fr-https"
  project    = var.gcp_project_id
  target     = google_compute_target_https_proxy.site[0].id
  port_range = "443"
  ip_address = google_compute_global_address.site.address
}
