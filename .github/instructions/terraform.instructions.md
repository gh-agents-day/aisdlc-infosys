---
applyTo: "infra/**/*.tf"
---
# Terraform guidelines
- The azurerm provider is pinned in `versions.tf`. Use variables for anything that is environment specific.
- Every app setting that the app *requires* must be declared in **both** the production site and the `staging` slot.
- Tag every resource with `local.tags`.
- Run `terraform fmt` and `terraform validate` before committing.
