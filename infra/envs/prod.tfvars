env          = "prod"
project_slug = "connect"

gcp_project_id = "n"
gcp_region     = "us-central1"
github_repo    = "" # TODO: set to the connected GitHub repo name

cloud_run_cpu           = "1"
cloud_run_memory        = "512Mi"
cloud_run_min_instances = 1
cloud_run_max_instances = 10
cloud_run_concurrency   = 80

backend_env_vars = {
  LOG_LEVEL = "INFO"
}

backend_allow_unauthenticated = true

frontend_domain = ""
