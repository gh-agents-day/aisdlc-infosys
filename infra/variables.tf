variable "app_name" {
  description = "Globally unique App Service name (becomes <app_name>.azurewebsites.net)."
  type        = string
}

variable "location" {
  description = "Azure region."
  type        = string
  default     = "eastus"
}

variable "resource_group_name" {
  description = "Resource group for the app. Defaults to rg-<app_name>."
  type        = string
  default     = null
}

variable "sku_name" {
  description = "App Service plan SKU. Deployment slots need Standard (S1) or higher."
  type        = string
  default     = "S1"
}
