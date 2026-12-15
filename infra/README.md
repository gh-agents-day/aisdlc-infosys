# Neon Drift infrastructure (Terraform → Azure App Service)

| Resource | Purpose |
|---|---|
| Resource group `rg-<app_name>` | Holds everything |
| App Service plan (Linux, **S1**) | S1 is the cheapest tier with deployment slots |
| Web App `<app_name>` | Production |
| Slot `staging` | Blue/green: deploy here, test, then swap |
| Application Insights + Log Analytics | Telemetry |

## First-time setup
Run the bootstrap once. It creates the OIDC identity, the state storage, and the GitHub variables:
```bash
az login
./infra/bootstrap/setup-oidc.sh <owner/repo> <app_name> [location]
```
After that, the **Infra** workflow plans on every PR and applies on `main` after the `infra` environment approval.

## Local try-out (no remote state)
```bash
cd infra
cp terraform.tfvars.example terraform.tfvars   # set a unique app_name
terraform init -backend=false && terraform validate
```

## Cost and clean-up
S1 costs roughly USD 70 per month. Destroy everything after the workshop:
```bash
az group delete -n rg-<app_name> --yes --no-wait
```
