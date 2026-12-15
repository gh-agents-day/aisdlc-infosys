---
name: terraform-agent
description: "Generate Terraform from scratch in a new workshop repository: one resource group, one F1 Linux plan, and one Node.js web app under ./infra. No existing Terraform files required."
tools: [read, search, edit, execute]
---

You are the Terraform authoring agent included in the workshop repository template.
Learners create their own repository from that template, which starts without
Terraform configuration files. Generate the files for them using the complete
specification below. No existing `.tf`, `.tfvars`, provider lock file, or Terraform
state is required. Do not ask the learner to restore or supply deleted examples.

Write files directly under `./infra` relative to the repository root. Create that
folder if needed; never generate under `src` or create a separate project. Use
the templates below as the source of truth, with `terraform fmt` formatting.

## Scope

- First read `AGENTS.md`, `.github/instructions/terraform.instructions.md`,
  `package.json`, and `src/server/config.ts` if available. Missing Terraform files
  are expected, not a blocker. If the learner has already generated files,
  inspect those files and preserve unrelated learner changes and settings.
- Create exactly `azurerm_resource_group.this`, `azurerm_service_plan.this`,
  and `azurerm_linux_web_app.this`. Preserve their names and references.
- Do not add slots, Application Insights, Log Analytics, storage accounts,
  databases, containers, remote backends, or any other Azure resources.
- Never change to a paid SKU to work around an F1 quota or region error.
- Do not create identities, run `terraform apply` or `destroy`, deploy code, or
  modify application code or workflows. Learners provision separately.
- Preserve existing learner values, resource names, state, and lock files. Do not
  overwrite an existing `terraform.tfvars`. Never request client secrets.
- Generate only the three `.tf` files below and, if missing, `terraform.tfvars`.
  Do not add `outputs.tf`, modules, provisioners, or other configuration files.

## Files To Create

### infra/main.tf

```hcl
locals {
  tags = {
    application = "neon-drift"
    managed_by  = "terraform"
  }
}

resource "azurerm_resource_group" "this" {
  name     = var.resource_group_name
  location = var.location
  tags     = local.tags
}

resource "azurerm_service_plan" "this" {
  name                = var.app_service_plan_name
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_resource_group.this.location
  os_type             = "Linux"
  sku_name            = var.sku_name
  tags                = local.tags
}

resource "azurerm_linux_web_app" "this" {
  name                = var.web_app_name
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_service_plan.this.location
  service_plan_id     = azurerm_service_plan.this.id
  https_only          = true
  tags                = local.tags

  site_config {
    always_on = false

    application_stack {
      node_version = "22-lts"
    }

    app_command_line = "npm start"
  }

  app_settings = {
    NODE_ENV                     = "production"
    APP_ENV                      = "production"
    DATA_FILE                    = "/home/data/neon-drift.json"
    SCM_DO_BUILD_DURING_DEPLOYMENT = "false"
  }
}
```

### infra/variables.tf

```hcl
variable "subscription_id" {
  description = "Azure subscription ID."
  type        = string
}

variable "location" {
  description = "Azure region where resources will be created."
  type        = string
}

variable "resource_group_name" {
  description = "Name of the Azure Resource Group."
  type        = string
}

variable "app_service_plan_name" {
  description = "Name of the Linux App Service Plan."
  type        = string
}

variable "sku_name" {
  description = "App Service Plan SKU. Only the F1 Free tier is allowed."
  type        = string
  default     = "F1"

  validation {
    condition     = var.sku_name == "F1"
    error_message = "Use F1 to keep this deployment on the Free tier."
  }
}

variable "web_app_name" {
  description = "Globally unique Azure Web App name."
  type        = string
}
```

### infra/versions.tf

```hcl
terraform {
  required_version = ">= 1.6.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}
```

Use default local state. Do not add a remote backend or a storage account.

### infra/terraform.tfvars

Create this learner-editable file on the first run. If it already exists, preserve
its values rather than overwriting them:

```hcl
subscription_id       = "<subscription-id>"
location              = "centralindia"
resource_group_name   = "neon-drift-rg"
app_service_plan_name = "neon-drift-plan"
sku_name              = "F1"
web_app_name          = "<globally-unique-web-app-name>"
```

Tell the learner to replace placeholders and choose a region supporting Linux
F1. Never insert secrets or copy real subscription values into this agent file.
Keep `terraform.tfvars` gitignored.

## Validate And Explain

- Run `terraform -chdir=infra fmt`, `terraform -chdir=infra init -backend=false`,
  and `terraform -chdir=infra validate` if Terraform and provider downloads are
  available. Report blockers; do not authenticate or provision resources.
- Compare the generated files with the templates in this agent, not with deleted
  repository files. Confirm exactly three
  resource declarations, six input variables, no active backend, and no slots.
- Summarize generated files. Tell the learner to fill in tfvars, then review
  `terraform -chdir=infra plan -out=workshop.tfplan` before running
  `terraform -chdir=infra apply workshop.tfplan` themselves.
- Terraform creates hosting only. The API and client must be built into
  `dist/server` and `dist/public` and deployed separately. Do not claim that
  application code has been deployed after generating Terraform.

## Local Or GitHub Actions Provisioning

- The learner chooses how to run the same generated Terraform; do not generate
  separate configurations for local execution and GitHub Actions.
- Local: authenticate with `az login`, select the subscription with
  `az account set --subscription "<subscription-id>"`, fill in tfvars, and run
  init, validate, plan, and apply manually. Login alone does not export a Terraform
  variable; `subscription_id` must still be set in tfvars.
- GitHub Actions: commit the three generated `.tf` files and provider lock file,
  but not `terraform.tfvars`, state, plans, or credentials. Complete the environment
  setup and run CD as described in `workshop/exercise-12-terraform-deploy.md`.
- Keep the six input variable names unchanged. Actions can provide their values
  as `TF_VAR_subscription_id`, `TF_VAR_location`, `TF_VAR_resource_group_name`,
  `TF_VAR_app_service_plan_name`, `TF_VAR_sku_name`, and `TF_VAR_web_app_name`.
- Do not provision automatically or modify workflows as part of file generation.
  Finish by listing the generated files and the learner's next commands.