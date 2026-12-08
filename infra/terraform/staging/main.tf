# Sprint 10 Story 3: "verify a new environment can be created from code."
#
# settings.tf manages settings on the EXISTING production project (via
# `terraform import`) -- it can't provision a new environment on its
# own. This file uses the supabase/supabase provider's supabase_project
# resource (confirmed present via `terraform providers schema -json`
# against the real provider v1.9.1, not assumed) to actually create a
# new, separate Supabase project for staging -- the concrete mechanism
# "staging environment reproducible from IaC" needs.
#
# Status: syntactically valid (verified with `terraform validate` against
# the real downloaded provider), never applied. Creating a real project
# costs real money on a paid Supabase org plan and needs an
# organization_id + database password this session has no access to --
# same class of credential gap as settings.tf's Personal Access Token
# requirement (see README.md). Whoever runs this for real should also
# decide instance_size deliberately (defaults to whatever the provider's
# computed default is if left unset -- confirm that's acceptable for a
# staging budget before applying).

resource "supabase_project" "staging" {
  name              = "privacykavach-staging"
  organization_id   = var.staging_organization_id
  database_password = var.staging_database_password

  # Same region as production (ap-south-1, Mumbai -- confirmed via
  # supabase/.temp/pooler-url pointing at aws-1-ap-south-1.pooler.supabase.com)
  # so staging's latency/data-residency characteristics match what
  # production actually runs, not a guess.
  region = "ap-south-1"
}

output "staging_project_id" {
  value       = supabase_project.staging.id
  description = "The new staging project's ref ID -- use this to point supabase/config.toml's project_id, CI secrets, and .env.local at the new environment."
}
