import { redirect } from 'next/navigation'

// Paired with the old /auth/login stub -- see that page for context. /login now
// handles phone entry and OTP verification in one flow.
export default function AuthVerifyRedirect() {
  redirect('/login')
}
