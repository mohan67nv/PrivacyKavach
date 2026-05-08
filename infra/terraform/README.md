# Terraform — Supabase Project Settings

Status: **groundwork, not verified, not applied.** Per
`docs/Audit/SPRINT_PLAN_V4.md` Sprint 2 ("IaC groundwork (start) ...
finishes in Sprint 10") — this is the starting scaffold, not a finished
IaC setup. Nothing in this directory has been run against the real
project: there's no Terraform CLI or Supabase Personal Access Token
available in the environment this was written in, so it hasn't been
`terraform init`'d, `plan`'d, or `apply`'d even once.

## What's here

- `versions.tf` — Terraform + `supabase/supabase` provider version pins,
  local state backend (see the note in that file about moving to a
  remote backend before more than one person uses this).
- `providers.tf` — provider config, reads the access token from a
  variable (never hardcode it).
- `variables.tf` — `supabase_access_token` (sensitive), `project_ref`.
- `settings.tf` — a `supabase_settings` resource with **placeholder**
  values for `api`, and `auth`/`database` blocks commented out entirely.
  Read the warning comment at the top of that file before touching it.
- `terraform.tfvars.example` — copy to `terraform.tfvars` (gitignored)
  or use `TF_VAR_*` env vars instead.

## Before running this for real

1. Get a Supabase **Personal Access Token** (account-level, from
   [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)) —
   this is different from the project's anon/service-role keys already
   tracked in `docs/security/SECRETS_ROTATION_LOG.md`.
2. `terraform init`
3. `terraform import supabase_settings.production "$PROJECT_REF"` — pulls
   the project's *actual* current settings into state. Do this before
   ever running `apply`.
4. `terraform plan` — compare the diff against `settings.tf`'s
   placeholders. Fill in real values to match the live project (or
   remove keys you don't want Terraform managing) until the plan shows
   **no changes**. Only past that point does `terraform apply` become
   safe to use for deliberate changes.
5. Consider a remote state backend before this is used by more than one
   person (see `versions.tf`).

## Why this exists

The goal (per the sprint plan) is for project configuration to become
partially reproducible from code instead of only living in whoever's
memory clicked through the Supabase dashboard last. This is the
scaffold for that; it does not change anything about the live project
by itself.
