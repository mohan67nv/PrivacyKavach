import { redirect } from 'next/navigation'

// This page previously had its own (fully unwired, simulated) login form.
// /login is the real, actually-linked-from-everywhere login page -- see
// docs/security/SECRETS_ROTATION_LOG.md / the Sprint 1 auth commits for context.
// Kept as a redirect rather than deleted in case anything external still links here.
export default function AuthLoginRedirect() {
  redirect('/login')
}
