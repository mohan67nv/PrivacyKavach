variable "supabase_access_token" {
  description = "Supabase Personal Access Token (account-level, not a project anon/service-role key). Set via TF_VAR_supabase_access_token or terraform.tfvars (gitignored)."
  type        = string
  sensitive   = true
}

variable "staging_organization_id" {
  description = "Supabase organization ID (Settings > General in the dashboard, or `supabase orgs list` via the CLI) to create the staging project under."
  type        = string
}

variable "staging_database_password" {
  description = "Password for the new staging project's Postgres superuser, set at creation time. Generate a real random secret -- never reuse production's password."
  type        = string
  sensitive   = true
}
