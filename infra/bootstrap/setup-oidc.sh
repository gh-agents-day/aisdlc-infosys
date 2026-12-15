#!/usr/bin/env bash
# One-time bootstrap for the Neon Drift workshop:
#  - Terraform remote-state storage
#  - Entra ID app + service principal with GitHub OIDC federated credentials (no secrets!)
#  - GitHub Actions variables and environments
# Usage: ./infra/bootstrap/setup-oidc.sh <owner/repo> <app_name> [location]
# Requires: az (logged in), gh (logged in, repo admin), jq
set -euo pipefail

REPO="${1:?usage: setup-oidc.sh <owner/repo> <app_name> [location]}"
APP_NAME="${2:?app_name required (globally unique, e.g. neon-drift-yourhandle)}"
LOCATION="${3:-eastus}"

SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
TENANT_ID="$(az account show --query tenantId -o tsv)"
TFSTATE_RG="rg-${APP_NAME}-tfstate"
TFSTATE_SA="st$(echo "${APP_NAME}" | tr -dc 'a-z0-9' | cut -c1-16)tf"
APP_RG="rg-${APP_NAME}"

echo "▶ Terraform state: $TFSTATE_RG / $TFSTATE_SA"
az group create -n "$TFSTATE_RG" -l "$LOCATION" -o none
az storage account create -n "$TFSTATE_SA" -g "$TFSTATE_RG" -l "$LOCATION" --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false -o none
az storage container create -n tfstate --account-name "$TFSTATE_SA" --auth-mode login -o none || \
  az storage container create -n tfstate --account-name "$TFSTATE_SA" -o none

echo "▶ Entra ID app registration for GitHub OIDC"
CLIENT_ID="$(az ad app create --display-name "gh-${APP_NAME}" --query appId -o tsv)"
az ad sp create --id "$CLIENT_ID" -o none 2>/dev/null || true
SP_ID="$(az ad sp show --id "$CLIENT_ID" --query id -o tsv)"

# Workshop simplicity: Contributor on the subscription (Terraform creates the app RG).
# Production tip: scope this to pre-created resource groups instead.
az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
  --role Contributor --scope "/subscriptions/$SUBSCRIPTION_ID" -o none
az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
  --role "Storage Blob Data Contributor" \
  --scope "$(az storage account show -n "$TFSTATE_SA" -g "$TFSTATE_RG" --query id -o tsv)" -o none

add_fic() {
  local name="$1" subject="$2"
  az ad app federated-credential create --id "$CLIENT_ID" --parameters "$(jq -n \
    --arg n "$name" --arg s "$subject" \
    '{name:$n, issuer:"https://token.actions.githubusercontent.com", subject:$s, audiences:["api://AzureADTokenExchange"]}')" -o none
  echo "  ✓ federated credential: $subject"
}
for env in staging production infra rollback; do
  add_fic "env-$env" "repo:${REPO}:environment:${env}"
done
add_fic "branch-main" "repo:${REPO}:ref:refs/heads/main"
add_fic "pull-request" "repo:${REPO}:pull_request"

echo "▶ GitHub environments"
for env in staging production infra rollback; do
  gh api --method PUT "repos/${REPO}/environments/${env}" --silent
  echo "  ✓ $env"
done
echo "  ℹ Add required reviewers to 'production' and 'infra' in Settings → Environments."

echo "▶ GitHub Actions variables"
gh variable set AZURE_CLIENT_ID       -R "$REPO" -b "$CLIENT_ID"
gh variable set AZURE_TENANT_ID       -R "$REPO" -b "$TENANT_ID"
gh variable set AZURE_SUBSCRIPTION_ID -R "$REPO" -b "$SUBSCRIPTION_ID"
gh variable set APP_NAME              -R "$REPO" -b "$APP_NAME"
gh variable set RESOURCE_GROUP        -R "$REPO" -b "$APP_RG"
gh variable set TFSTATE_RESOURCE_GROUP -R "$REPO" -b "$TFSTATE_RG"
gh variable set TFSTATE_STORAGE_ACCOUNT -R "$REPO" -b "$TFSTATE_SA"

echo "✅ Done. Next: run the Infra workflow (Actions → Infra → Run workflow) and approve the 'infra' environment."
