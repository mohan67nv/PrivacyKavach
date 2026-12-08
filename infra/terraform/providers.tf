provider "supabase" {
  # Reads from the SUPABASE_ACCESS_TOKEN environment variable by default
  # (a Personal Access Token from https://supabase.com/dashboard/account/tokens,
  # not the project's anon/service-role keys). Never hardcode it here.
  access_token = var.supabase_access_token
}
