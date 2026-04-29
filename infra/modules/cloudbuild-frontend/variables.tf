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

variable "target_project_id" {
  type = string
}

variable "target_bucket" {
  type = string
}

variable "target_url_map" {
  type = string
}

variable "labels" {
  type    = map(string)
  default = {}
}
