variable "name" {
  type = string
}

variable "description" {
  type = string
}

variable "env" {
  type = string
}

variable "cloud_build_project_id" {
  type = string
}

variable "cloud_build_connection" {
  type = string
}

variable "cloud_build_connection_location" {
  type = string
}

variable "github_org" {
  type = string
}

variable "github_repo" {
  type = string
}

# Target (where the service runs)
variable "target_project_id" {
  type = string
}

variable "target_region" {
  type = string
}

variable "target_service_name" {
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

variable "labels" {
  type    = map(string)
  default = {}
}
