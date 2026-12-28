// Pure decision logic for the email/password auth screens.
// Kept free of React and Supabase imports so it can be unit-tested.

export const EXISTING_ACCOUNT_MESSAGE =
  'You already have an account with this email. Sign in instead — if you joined with Google, use Continue with Google.'

export const CONFIRM_EMAIL_MESSAGE = 'Check your email to confirm your account'

export const INVALID_CREDENTIALS_MESSAGE =
  "That email and password don't match. If you signed up with Google, use Continue with Google above."

// The same words for every address, so the page never says who has an account.
export const RESET_SENT_MESSAGE =
  'If that email has an account, a link is on its way. Open it on this same device, in this same browser. No email after a few minutes? Check spam.'

export const LINK_FAILED_MESSAGE =
  'That sign-in did not finish. An emailed link works once, for a short time, and only in the browser where you asked for it. Please try again.'

export type SignupOutcome = 'ok' | 'existing' | 'confirm-email' | 'error'

interface SignupDataLike {
  user?: { identities?: unknown[] | null } | null
  session?: unknown | null
}

interface AuthErrorLike {
  message?: string
  code?: string
}

/**
 * Classify the result of supabase.auth.signUp.
 * - error            → 'error' (show the error message verbatim)
 * - identities: []   → 'existing' (Supabase's fake success for an email that is already registered)
 * - session present  → 'ok' (normal success, continue to onboarding)
 * - no session       → 'confirm-email' (email confirmation required)
 */
export function signupOutcome(
  data: SignupDataLike | null | undefined,
  error: AuthErrorLike | null | undefined
): SignupOutcome {
  if (error) return 'error'
  const user = data?.user
  if (user && Array.isArray(user.identities) && user.identities.length === 0) return 'existing'
  if (data?.session) return 'ok'
  return 'confirm-email'
}

/** Surface the auth error's own message (e.g. weak-password reasons) rather than a generic string. */
export function authErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as AuthErrorLike).message
    if (typeof message === 'string' && message.trim()) return message
  }
  return fallback
}

/** Login error text: a Google hint for invalid credentials, otherwise the original message. */
export function loginErrorMessage(error: unknown): string {
  const e = (error && typeof error === 'object' ? error : {}) as AuthErrorLike
  if (
    e.code === 'invalid_credentials' ||
    (typeof e.message === 'string' && e.message.includes('Invalid login credentials'))
  ) {
    return INVALID_CREDENTIALS_MESSAGE
  }
  return authErrorMessage(error, 'Login failed')
}

/** Error text for a password reset request, or null when the page should say the link was sent. */
export function resetRequestError(error: AuthErrorLike | null | undefined): string | null {
  if (!error) return null
  if (error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit') {
    return 'Too many requests right now. Please wait a few minutes and try again.'
  }
  return 'We could not send that email. Please try again later.'
}
