variable "name_prefix" {
  type = string
}

variable "gcp_project_id" {
  type = string
}

variable "gcp_region" {
  type = string
}

variable "bucket_name" {
  type = string
}

variable "custom_domain" {
  type    = string
  default = ""
}

variable "labels" {
  type    = map(string)
  default = {}
}
