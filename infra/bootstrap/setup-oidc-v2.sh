#!/usr/bin/env bash
# Rerunnable bootstrap for the Neon Drift workshop:
#  - Terraform remote-state storage
#  - Entra ID app + service principal with GitHub OIDC federated credentials (no secrets!)
#  - GitHub Actions environments and variables
#
# Differences from setup-oidc.sh:
#  - Registers both GitHub OIDC subject formats: legacy (repo:owner/repo:...) and
#    immutable (repo:owner@<id>/repo@<id>:...), used by repos created after 2026-07-15.
#  - Safe to rerun: reuses the app registration, role assignments and credentials.
#  - Validates the repository name before creating anything.
#  - Does not need jq, and works in Git Bash on Windows.
#
# Usage: ./infra/bootstrap/setup-oidc-v2.sh <owner/repo> <app_name> [location]
# Requires: az (logged in), gh (logged in, repo admin)
set -euo pipefail

# Stop Git Bash rewriting Azure scopes such as /subscriptions/... into Windows paths.
export MSYS_NO_PATHCONV=1
export MSYS2_ARG_CONV_EXCL='*'

REPO="${1:?usage: setup-oidc-v2.sh <owner/repo> <app_name> [location]}"
APP_NAME="${2:?app_name required (globally unique, e.g. neon-drift-yourhandle)}"
LOCATION="${3:-eastus}"

ISSUER="https://token.actions.githubusercontent.com"
AUDIENCE="api://AzureADTokenExchange"
ENVIRONMENTS=(staging production infra rollback)

echo "▶ Checking GitHub repository $REPO"
if ! REPO_INFO="$(gh api "repos/${REPO}" --jq '"\(.owner.login) \(.owner.id) \(.name) \(.id)"' 2>/dev/null)"; then
  echo "❌ Repository '$REPO' not found, or gh is not logged in with access to it." >&2
  exit 1
fi
read -r OWNER OWNER_ID REPO_NAME REPO_ID <<<"$(tr -d '\r' <<<"$REPO_INFO")"
REPO="${OWNER}/${REPO_NAME}"
LEGACY_PREFIX="repo:${OWNER}/${REPO_NAME}"
IMMUTABLE_PREFIX="repo:${OWNER}@${OWNER_ID}/${REPO_NAME}@${REPO_ID}"
echo "  ✓ $REPO (owner id $OWNER_ID, repo id $REPO_ID)"

SUBSCRIPTION_ID="$(az account show --query id -o tsv | tr -d '\r')"
TENANT_ID="$(az account show --query tenantId -o tsv | tr -d '\r')"
echo "  ✓ Azure subscription: $(az account show --query name -o tsv) ($SUBSCRIPTION_ID)"

TFSTATE_RG="rg-${APP_NAME}-tfstate"
TFSTATE_SA="st$(echo "${APP_NAME}" | tr -dc 'a-z0-9' | cut -c1-16)tf"
APP_RG="rg-${APP_NAME}"

echo "▶ Terraform state: $TFSTATE_RG / $TFSTATE_SA"
az group create -n "$TFSTATE_RG" -l "$LOCATION" -o none
az storage account create -n "$TFSTATE_SA" -g "$TFSTATE_RG" -l "$LOCATION" --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false -o none
az storage container create -n tfstate --account-name "$TFSTATE_SA" --auth-mode login -o none || \
  az storage container create -n tfstate --account-name "$TFSTATE_SA" -o none

echo "▶ Entra ID app registration for GitHub OIDC"
CLIENT_ID="$(az ad app list --display-name "gh-${APP_NAME}" --query "[0].appId" -o tsv | tr -d '\r')"
if [ -n "$CLIENT_ID" ]; then
  echo "  ✓ reusing existing app gh-${APP_NAME} ($CLIENT_ID)"
else
  CLIENT_ID="$(az ad app create --display-name "gh-${APP_NAME}" --query appId -o tsv | tr -d '\r')"
  echo "  ✓ created app gh-${APP_NAME} ($CLIENT_ID)"
fi
az ad sp show --id "$CLIENT_ID" -o none 2>/dev/null || az ad sp create --id "$CLIENT_ID" -o none
SP_ID="$(az ad sp show --id "$CLIENT_ID" --query id -o tsv | tr -d '\r')"

ensure_role() {
  local role="$1" scope="$2"
  local count
  count="$(az role assignment list --assignee "$SP_ID" --role "$role" --scope "$scope" --query "length(@)" -o tsv | tr -d '\r')"
  if [ "$count" = "0" ]; then
    az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
      --role "$role" --scope "$scope" -o none
    echo "  ✓ granted $role"
  else
    echo "  ✓ $role already granted"
  fi
}
# Workshop simplicity: Contributor on the subscription (Terraform creates the app RG).
# Production tip: scope this to pre-created resource groups instead.
ensure_role "Contributor" "/subscriptions/$SUBSCRIPTION_ID"
ensure_role "Storage Blob Data Contributor" \
  "$(az storage account show -n "$TFSTATE_SA" -g "$TFSTATE_RG" --query id -o tsv | tr -d '\r')"

echo "▶ Federated credentials (legacy + immutable subject formats)"
EXISTING_FICS="$(az ad app federated-credential list --id "$CLIENT_ID" --query "[].name" -o tsv | tr -d '\r')"

add_fic() {
  local name="$1" subject="$2"
  local params
  params="$(printf '{"name":"%s","issuer":"%s","subject":"%s","audiences":["%s"]}' \
    "$name" "$ISSUER" "$subject" "$AUDIENCE")"
  if grep -qxF "$name" <<<"$EXISTING_FICS"; then
    az ad app federated-credential update --id "$CLIENT_ID" --federated-credential-id "$name" \
      --parameters "$params" -o none
    echo "  ✓ updated $name: $subject"
  else
    az ad app federated-credential create --id "$CLIENT_ID" --parameters "$params" -o none
    echo "  ✓ created $name: $subject"
  fi
}
for env in "${ENVIRONMENTS[@]}"; do
  add_fic "env-$env" "${LEGACY_PREFIX}:environment:${env}"
  add_fic "env-$env-ids" "${IMMUTABLE_PREFIX}:environment:${env}"
done
add_fic "branch-main" "${LEGACY_PREFIX}:ref:refs/heads/main"
add_fic "branch-main-ids" "${IMMUTABLE_PREFIX}:ref:refs/heads/main"
add_fic "pull-request" "${LEGACY_PREFIX}:pull_request"
add_fic "pull-request-ids" "${IMMUTABLE_PREFIX}:pull_request"

echo "▶ GitHub environments"
for env in "${ENVIRONMENTS[@]}"; do
  gh api --method PUT "repos/${REPO}/environments/${env}" --silent
  echo "  ✓ $env"
done
echo "  ℹ Add required reviewers to 'production' and 'infra' in Settings → Environments."

echo "▶ GitHub Actions variables"
gh variable set AZURE_CLIENT_ID         -R "$REPO" -b "$CLIENT_ID"
gh variable set AZURE_TENANT_ID         -R "$REPO" -b "$TENANT_ID"
gh variable set AZURE_SUBSCRIPTION_ID   -R "$REPO" -b "$SUBSCRIPTION_ID"
gh variable set APP_NAME                -R "$REPO" -b "$APP_NAME"
gh variable set RESOURCE_GROUP          -R "$REPO" -b "$APP_RG"
gh variable set TFSTATE_RESOURCE_GROUP  -R "$REPO" -b "$TFSTATE_RG"
gh variable set TFSTATE_STORAGE_ACCOUNT -R "$REPO" -b "$TFSTATE_SA"

echo "✅ Done. Next: run the Infra workflow (Actions → Infra → Run workflow) and approve the 'infra' environment."
