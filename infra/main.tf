locals {
  resource_group_name = coalesce(var.resource_group_name, "rg-${var.app_name}")

  tags = {
    app        = "neon-drift"
    managed-by = "terraform"
    workshop   = "aidlc"
  }

  # Settings shared by production and the staging slot.
  common_app_settings = {
    NODE_ENV                              = "production"
    SCM_DO_BUILD_DURING_DEPLOYMENT        = "false"
    DATA_FILE                             = "/home/data/neon-drift.json"
    APPLICATIONINSIGHTS_CONNECTION_STRING = azurerm_application_insights.ai.connection_string
  }

  site_config = {
    node_version      = "20-lts"
    health_check_path = "/healthz"
    app_command_line  = "node dist/server/index.js"
  }
}

resource "azurerm_resource_group" "rg" {
  name     = local.resource_group_name
  location = var.location
  tags     = local.tags
}

resource "azurerm_log_analytics_workspace" "law" {
  name                = "log-${var.app_name}"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "PerGB2018"
  retention_in_days   = 30
  tags                = local.tags
}

resource "azurerm_application_insights" "ai" {
  name                = "appi-${var.app_name}"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  workspace_id        = azurerm_log_analytics_workspace.law.id
  application_type    = "Node.JS"
  tags                = local.tags
}

resource "azurerm_service_plan" "plan" {
  name                = "asp-${var.app_name}"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  os_type             = "Linux"
  sku_name            = var.sku_name
  tags                = local.tags
}

# ---------------- Production site ----------------
resource "azurerm_linux_web_app" "app" {
  name                = var.app_name
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  service_plan_id     = azurerm_service_plan.plan.id
  https_only          = true
  tags                = local.tags

  site_config {
    always_on                         = true
    health_check_path                 = local.site_config.health_check_path
    health_check_eviction_time_in_min = 2
    app_command_line                  = local.site_config.app_command_line

    application_stack {
      node_version = local.site_config.node_version
    }
  }

  app_settings = merge(local.common_app_settings, {
    APP_ENV = "production"
  })

  # Slot-specific ("sticky") settings stay with the slot during a swap.
  sticky_settings {
    app_setting_names = ["APP_ENV"]
  }

  lifecycle {
    # GIT_SHA is stamped by the CD pipeline on every deploy.
    ignore_changes = [app_settings["GIT_SHA"]]
  }
}

# ---------------- Staging slot (blue/green) ----------------
resource "azurerm_linux_web_app_slot" "staging" {
  name           = "staging"
  app_service_id = azurerm_linux_web_app.app.id
  https_only     = true
  tags           = local.tags

  site_config {
    always_on                         = true
    health_check_path                 = local.site_config.health_check_path
    health_check_eviction_time_in_min = 2
    app_command_line                  = local.site_config.app_command_line

    application_stack {
      node_version = local.site_config.node_version
    }
  }

  app_settings = merge(local.common_app_settings, {
    APP_ENV = "staging"
  })

  lifecycle {
    ignore_changes = [app_settings["GIT_SHA"]]
  }
}
