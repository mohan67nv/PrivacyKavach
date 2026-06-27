# Terraform — Supabase Infrastructure

Sprint 10 Story 3 ("IaC completion"): matured from an unverifiable
scaffold into HCL that's actually been validated against the real
Terraform CLI and the real `supabase/supabase` provider (installed and
run this sprint -- `terraform init`/`validate`/`plan -target` all
executed for real, not assumed). Still **never applied**: applying
either module needs credentials this environment doesn't have access to
(a Supabase Personal Access Token, and for the staging module, an
organization ID + database password) -- see "What's actually verified"
below for the precise line between "checked" and "would still need a
human with real credentials to run once."

Two independent root modules, each with its own state, deliberately not
sharing a directory:

## `infra/terraform/` — manage settings on the existing production project

- `versions.tf` — Terraform + provider version pins, local state backend.
- `providers.tf` — provider config, reads the access token from a variable.
- `variables.tf` — `supabase_access_token` (sensitive), `project_ref`.
- `settings.tf` — a `supabase_settings` resource with **placeholder**
  values for `api`, `auth`/`database` blocks commented out. Read the
  warning comment at the top of that file before touching it.
- `terraform.tfvars.example` — copy to `terraform.tfvars` (gitignored) or
  use `TF_VAR_*` env vars instead.

### Before running this for real

1. Get a Supabase **Personal Access Token** (account-level, from
   [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)) --
   different from the project's anon/service-role keys in
   `docs/security/SECRETS_ROTATION_LOG.md`.
2. `terraform init`
3. `terraform import supabase_settings.production "$PROJECT_REF"` -- pulls
   the project's *actual* current settings into state. Do this before
   ever running `apply`.
4. `terraform plan` -- compare the diff against `settings.tf`'s
   placeholders. Fill in real values to match the live project (or
   remove keys you don't want Terraform managing) until the plan shows
   **no changes**. Only past that point does `terraform apply` become
   safe for deliberate changes.
5. Consider a remote state backend before more than one person uses this
   (see `versions.tf`).

## `infra/terraform/staging/` — provision a brand-new staging project

This is the piece that actually answers "can a new environment be
created from code": `supabase_project`, a real resource the provider
exposes (confirmed via `terraform providers schema -json` against the
downloaded provider, not assumed -- the schema also has
`supabase_edge_function`/`supabase_edge_function_secrets`, worth a look
if edge function deployment should move into Terraform too someday,
out of scope for this pass). Separate module/state from the settings
module above on purpose -- tested empirically: with both resources in
one directory, even `terraform plan -target=<one-resource>` still failed
demanding the *other* resource's required variables, because Terraform
evaluates every declared root-module variable up front regardless of
`-target`. Splitting into two root modules made each plan cleanly with
only its own variables -- verified by actually running both.

Same region as production (`ap-south-1`, Mumbai -- confirmed via
`supabase/.temp/pooler-url`), so staging's latency/residency
characteristics match what production actually runs.

### Before running this for real

1. The same Personal Access Token as above.
2. A Supabase **organization ID** and a fresh **database password** --
   see `terraform.tfvars.example` in this directory.
3. `terraform init`, then `terraform plan` -- review the plan (creating a
   real project has a real cost on a paid org plan; make sure that's
   intended before `apply`).
4. `terraform apply`. The `staging_project_id` output gives you the new
   project's ref -- point `supabase/config.toml`, CI secrets, and a new
   `.env.local` at it.

## What's actually verified, and what still needs a human with real credentials

| Checked | How |
|---|---|
| Both modules are syntactically valid HCL | `terraform validate`, real CLI, both directories |
| The provider actually exposes the resources both modules reference | `terraform providers schema -json` against the real downloaded `supabase/supabase` v1.9.1 provider |
| Splitting into two modules actually removes the cross-module variable-coupling problem | `terraform plan -target=` tested in both the combined and split layouts, output compared |
| A plan can be generated end-to-end with placeholder credentials | `terraform plan` run with dummy `TF_VAR_*` values in both modules, produced a clean, expected diff |

| Not verified, needs a human | Why |
|---|---|
| `terraform import` against the real production project | Needs a real Supabase Personal Access Token, not available in this environment |
| `terraform apply` for either module against anything real | Same credential gap, plus staging's `apply` has a real recurring cost -- shouldn't happen without a deliberate decision anyway |
| Whether `settings.tf`'s placeholder `api`/`auth`/`database` values actually match the live project | Only resolvable by running the real `import` + `plan` diff described above |

## Why this exists

The goal (per the sprint plan) is for project configuration -- and now,
concretely, a whole new environment -- to become reproducible from code
instead of only living in whoever's memory clicked through the Supabase
dashboard last. Nothing in this directory changes the live project by
itself; every `apply` is still a deliberate, separately-authorized action.
