terraform {
  required_version = ">= 1.6.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }

  # Remote state. Values are passed with -backend-config in .github/workflows/infra.yml.
  # For a local-only try-out, run: terraform init -backend=false  (and see README in this folder).
  backend "azurerm" {
    use_oidc = true
  }
}

provider "azurerm" {
  features {}
  use_oidc = true
}
