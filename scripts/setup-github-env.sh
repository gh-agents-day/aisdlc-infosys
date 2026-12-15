#!/usr/bin/env bash
set -euo pipefail
set +x

# Creates a GitHub Environment and sets the Azure secrets and Terraform variables
# required by .github/workflows/deploy-free.yml.
#
# Reads resource values and subscription_id from infra/terraform.tfvars (if present),
# uses exported env vars as overrides, and prompts for missing Terraform values.
# Creates an Entra service principal and stores its generated credentials in GitHub.
# Requires authenticated Azure and GitHub CLIs.
#
# Usage:
#   bash scripts/setup-github-env.sh
#
# Optional overrides (defaults: repository of this clone, environment terraform-deploy):
#   REPO="owner/repo" ENV_NAME="terraform-deploy" SP_NAME="github-terraform-deploy-demo" bash scripts/setup-github-env.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

REPO="${REPO:-}"
ENV_NAME="${ENV_NAME:-terraform-deploy}"
SP_NAME="${SP_NAME:-github-terraform-deploy-demo}"
TFVARS_FILE="${TFVARS_FILE:-${REPO_ROOT}/infra/terraform.tfvars}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Error: GitHub CLI ('gh') is not installed. Install it from https://cli.github.com/" >&2
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Error: GitHub CLI is not authenticated. Run 'gh auth login' first." >&2
  exit 1
fi

if [[ -z "$REPO" ]]; then
  if ! REPO="$(cd "$REPO_ROOT" && gh repo view --json nameWithOwner --jq .nameWithOwner)" || [[ -z "$REPO" ]]; then
    echo "Error: Could not detect the GitHub repository for this clone. Set REPO=\"owner/repo\" and retry." >&2
    exit 1
  fi
fi

for dependency in az; do
  if ! command -v "$dependency" >/dev/null 2>&1; then
    echo "Error: Required command '${dependency}' is not installed or not on PATH." >&2
    exit 1
  fi
done

if ! az account show --output none; then
  echo "Error: Azure CLI is not authenticated. Run 'az login' first." >&2
  exit 1
fi

trim() {
  local value="$1"
  value="${value//$'\r'/}"
  value="${value//$'\n'/}"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  printf '%s' "$value"
}

read_tfvars_value() {
  local key="$1"
  [[ -f "$TFVARS_FILE" ]] || return 0

  local line
  line="$(grep -E "^[[:space:]]*${key}[[:space:]]*=" "$TFVARS_FILE" | tail -n 1 || true)"
  [[ -n "$line" ]] || return 0

  local val="${line#*=}"
  val="$(trim "$val")"
  if [[ "$val" =~ ^\"([^\"]*)\" ]]; then
    val="${BASH_REMATCH[1]}"
  elif [[ "$val" =~ ^\'([^\']*)\' ]]; then
    val="${BASH_REMATCH[1]}"
  fi
  trim "$val"
}

_resolve_value() {
  local var_name="$1"
  local prompt_text="$2"
  local hide_input="$3"
  local tfvars_key="${4:-}"
  local default_val="${5:-}"
  local current="${!var_name:-}"

  if [[ -z "$current" && -n "$tfvars_key" ]]; then
    current="$(read_tfvars_value "$tfvars_key")"
    if [[ -n "$current" ]]; then
      if [[ "$hide_input" == "true" ]]; then
        echo "Loaded ${var_name} from ${TFVARS_FILE} (${tfvars_key})."
      else
        echo "Loaded ${var_name}='${current}' from ${TFVARS_FILE} (${tfvars_key})."
      fi
    fi
  fi

  if [[ -z "$current" ]]; then
    if [[ "$hide_input" == "true" ]]; then
      read -rsp "${prompt_text} (input hidden, press Enter when done): " current
      echo
    elif [[ -n "$default_val" ]]; then
      read -rp "${prompt_text} [${default_val}]: " current
      current="${current:-$default_val}"
    else
      read -rp "${prompt_text}: " current
    fi
  fi

  current="$(trim "$current")"
  if [[ -z "$current" ]]; then
    echo "Error: ${var_name} cannot be empty." >&2
    exit 1
  fi
  printf -v "$var_name" '%s' "$current"
}

read_secret() {
  _resolve_value "$1" "$2" "${3:-false}" "${4:-}"
}

read_var() {
  _resolve_value "$1" "$2" "false" "${3:-}" "${4:-}"
}

to_upper() {
  printf '%s' "$1" | tr '[:lower:]' '[:upper:]'
}

set_secret() {
  local name
  name="$(to_upper "$1")"
  if ! printf '%s' "$2" | gh secret set "$name" --repo "$REPO" --env "$ENV_NAME"; then
    echo "Error: Could not set GitHub secret '${name}'. The service principal already exists; GitHub configuration may be incomplete." >&2
    exit 1
  fi
}

set_variable() {
  local name
  name="$(to_upper "$1")"
  gh variable set "$name" --repo "$REPO" --env "$ENV_NAME" --body "$2"
}

echo "Configuring GitHub Environment '${ENV_NAME}' on '${REPO}'..."
if [[ -f "$TFVARS_FILE" ]]; then
  echo "Reading Terraform values from '${TFVARS_FILE}'..."
fi

# 1. Read mandatory Terraform values from tfvars in exact order (env/prompt fallback)
read_secret AZURE_SUBSCRIPTION_ID "Enter AZURE_SUBSCRIPTION_ID" "true" "subscription_id"
read_var AZURE_LOCATION "Enter AZURE_LOCATION" "location" "centralindia"
read_var RESOURCE_GROUP_NAME "Enter RESOURCE_GROUP_NAME" "resource_group_name" "todo-webapp-rg"
read_var APP_SERVICE_PLAN_NAME "Enter APP_SERVICE_PLAN_NAME" "app_service_plan_name" "todo-webapp-plan"
read_var SKU_NAME "Enter SKU_NAME (e.g. F1 for Free tier)" "sku_name" "F1"
read_var WEB_APP_NAME "Enter globally unique WEB_APP_NAME" "web_app_name"

echo "Creating/updating environment '${ENV_NAME}'..."
gh api --method PUT "repos/${REPO}/environments/${ENV_NAME}" --silent

echo "Creating service principal '${SP_NAME}' with subscription-scoped Contributor access..."
if SP_TSV="$(MSYS_NO_PATHCONV=1 az ad sp create-for-rbac \
  --name "$SP_NAME" \
  --role Contributor \
  --scopes "/subscriptions/${AZURE_SUBSCRIPTION_ID}" \
  --query "[appId, password, tenant]" \
  --output tsv)"; then
  :
else
  SP_EXIT_CODE=$?
  unset SP_TSV
  exit "$SP_EXIT_CODE"
fi

AZURE_CLIENT_ID=""
AZURE_CLIENT_SECRET=""
AZURE_TENANT_ID=""
{
  IFS= read -r AZURE_CLIENT_ID || true
  IFS= read -r AZURE_CLIENT_SECRET || true
  IFS= read -r AZURE_TENANT_ID || true
} <<<"$SP_TSV"
unset SP_TSV
AZURE_CLIENT_ID="$(trim "$AZURE_CLIENT_ID")"
AZURE_CLIENT_SECRET="$(trim "$AZURE_CLIENT_SECRET")"
AZURE_TENANT_ID="$(trim "$AZURE_TENANT_ID")"

if [[ -z "$AZURE_CLIENT_ID" || -z "$AZURE_CLIENT_SECRET" || -z "$AZURE_TENANT_ID" ]]; then
  unset AZURE_CLIENT_SECRET
  echo "Error: Azure CLI returned invalid or incomplete credentials; expected nonempty appId, password, and tenant. No GitHub secrets were changed." >&2
  echo "The identity may already exist in Entra. Review it before retrying." >&2
  exit 1
fi

echo "Setting environment secrets..."
set_secret "AZURE_SUBSCRIPTION_ID" "$AZURE_SUBSCRIPTION_ID"
set_secret "AZURE_CLIENT_ID" "$AZURE_CLIENT_ID"
set_secret "AZURE_CLIENT_SECRET" "$AZURE_CLIENT_SECRET"
set_secret "AZURE_TENANT_ID" "$AZURE_TENANT_ID"
unset AZURE_CLIENT_SECRET

echo "Setting environment variables..."
set_variable "AZURE_LOCATION" "$AZURE_LOCATION"
set_variable "RESOURCE_GROUP_NAME" "$RESOURCE_GROUP_NAME"
set_variable "APP_SERVICE_PLAN_NAME" "$APP_SERVICE_PLAN_NAME"
set_variable "SKU_NAME" "$SKU_NAME"
set_variable "WEB_APP_NAME" "$WEB_APP_NAME"

echo "Done! GitHub Environment '${ENV_NAME}' is configured."
