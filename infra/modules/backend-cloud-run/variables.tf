variable "name_prefix" {
  type = string
}

variable "service_name" {
  type = string
}

variable "gcp_project_id" {
  type = string
}

variable "gcp_region" {
  type = string
}

variable "artifact_registry_project" {
  type = string
}

variable "artifact_registry_location" {
  type = string
}

variable "artifact_registry_repo" {
  type = string
}

variable "cpu" {
  type    = string
  default = "1"
}

variable "memory" {
  type    = string
  default = "512Mi"
}

variable "min_instances" {
  type    = number
  default = 0
}

variable "max_instances" {
  type    = number
  default = 10
}

variable "concurrency" {
  type    = number
  default = 80
}

variable "env_vars" {
  type    = map(string)
  default = {}
}

variable "allow_unauthenticated" {
  type    = bool
  default = true
}

variable "labels" {
  type    = map(string)
  default = {}
}

variable "placeholder_image" {
  description = "First-time placeholder image used until Cloud Build deploys the real one. Never updated by Terraform again."
  type        = string
  default     = "us-docker.pkg.dev/cloudrun/container/hello"
}
