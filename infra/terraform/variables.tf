variable "supabase_access_token" {
  description = "Supabase Personal Access Token (account-level, not the project anon/service-role key). Set via TF_VAR_supabase_access_token or terraform.tfvars (gitignored)."
  type        = string
  sensitive   = true
}

variable "project_ref" {
  description = "The existing Supabase project's ref ID (found in the project URL / Settings > General)."
  type        = string
}
