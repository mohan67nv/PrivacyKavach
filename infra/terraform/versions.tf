terraform {
  required_version = ">= 1.6.0"

  required_providers {
    supabase = {
      source  = "supabase/supabase"
      version = "~> 1.0"
    }
  }

  # Local backend for now (state file stays out of git via .gitignore).
  # Move to a remote backend (Terraform Cloud, S3, etc.) before more than
  # one person ever runs this, so state isn't only on one machine.
  backend "local" {
    path = "terraform.tfstate"
  }
}
