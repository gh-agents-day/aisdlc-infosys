---
applyTo: "infra/**/*.tf"
---
# Terraform guidelines
- The azurerm provider is pinned in `versions.tf`. Use variables for anything that is environment specific.
- Create exactly one resource group, one Linux F1 App Service plan, and one Linux Web App. Do not add slots, Application Insights, Log Analytics, storage accounts, databases, or paid SKUs.
- Use Node.js 22 LTS, `npm start`, `always_on = false`, and the application settings specified in `.github/agents/terraform-agent.agent.md`.
- Use local Terraform state. Do not add a remote backend or commit state, plans, credentials, or `terraform.tfvars`.
- Keep the resource addresses `azurerm_resource_group.this`, `azurerm_service_plan.this`, and `azurerm_linux_web_app.this`; CD imports these addresses.
- Tag every resource with `local.tags`.
- Run `terraform fmt` and `terraform validate` before committing.
