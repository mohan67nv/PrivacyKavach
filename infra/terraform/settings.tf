# Groundwork only -- see README.md before running `terraform apply` against
# the real project. The JSON blocks below are placeholders, not a copy of
# the project's actual current settings. Sprint 10: this file's HCL syntax
# and the supabase_settings resource itself are now verified against the
# real Terraform CLI and the real downloaded supabase/supabase provider
# (terraform init/validate/plan all run for real) -- but the *values*
# below are still unverified against the live project, since that needs a
# real Supabase Personal Access Token this environment doesn't have.
# Applying this as-is could silently overwrite real auth/API settings on a
# production project.
#
# Safe first step for whoever picks this up:
#   1. terraform init
#   2. terraform import supabase_settings.production "$PROJECT_REF"
#   3. terraform plan   -- review the diff against the placeholders below
#      and fill them in to match reality (or delete keys you don't want
#      Terraform to manage) BEFORE the diff is empty
#   4. Only once `terraform plan` shows no unintended changes, start using
#      `terraform apply` for actual, deliberate config changes.

resource "supabase_settings" "production" {
  project_ref = var.project_ref

  api = jsonencode({
    db_schema            = "public,storage,graphql_public"
    db_extra_search_path = "public,extensions"
    max_rows              = 1000
  })

  # auth = jsonencode({
  #   site_url                 = "https://<production-domain>"
  #   additional_redirect_urls = ["https://<production-domain>/auth/callback"]
  #   jwt_expiry               = 3600
  #   disable_signup           = false
  #   mfa_max_enrolled_factors = 10
  # })

  # database = jsonencode({
  #   # Fill in after reviewing `terraform plan` against the live project.
  # })
}
