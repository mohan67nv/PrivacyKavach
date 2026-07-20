terraform {
  required_version = ">= 1.6.0"

  required_providers {
    supabase = {
      source  = "supabase/supabase"
      version = "~> 1.0"
    }
  }

  # Separate state from the production-settings module one level up
  # (../terraform.tfstate) -- deliberately: creating/destroying a staging
  # project should never be able to touch production's state, and
  # keeping them as independent root modules means `terraform plan`/
  # `apply` in one directory never needs the other module's variables to
  # be set at all (confirmed by testing: with both in one directory,
  # `-target` still failed requiring the other module's required
  # variables, since Terraform evaluates every declared variable in a
  # root module up front regardless of targeting).
  backend "local" {
    path = "terraform.tfstate"
  }
}
