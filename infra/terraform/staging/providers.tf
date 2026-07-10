provider "supabase" {
  # Same Personal Access Token as ../providers.tf -- account-level, works
  # across every project in the org, not project-specific. Reads from
  # SUPABASE_ACCESS_TOKEN / TF_VAR_supabase_access_token; never hardcode it.
  access_token = var.supabase_access_token
}
