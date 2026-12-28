import { describe, it, expect } from 'vitest'
import {
  signupOutcome,
  loginErrorMessage,
  authErrorMessage,
  resetRequestError,
  INVALID_CREDENTIALS_MESSAGE,
} from '@/lib/auth/messages'

describe('signupOutcome', () => {
  it("returns 'existing' when identities is an empty array (repeated sign-up)", () => {
    expect(signupOutcome({ user: { identities: [] }, session: null }, null)).toBe('existing')
  })

  it("returns 'ok' when a session is present", () => {
    expect(signupOutcome({ user: { identities: [{ id: '1' }] }, session: { access_token: 'x' } }, null)).toBe('ok')
  })

  it("returns 'confirm-email' when there is no session and identities is non-empty", () => {
    expect(signupOutcome({ user: { identities: [{ id: '1' }] }, session: null }, null)).toBe('confirm-email')
  })

  it("returns 'error' when signUp returned an error", () => {
    expect(signupOutcome({ user: null, session: null }, { message: 'Password is too weak' })).toBe('error')
  })
})

describe('loginErrorMessage', () => {
  it('gives the Google hint for code invalid_credentials', () => {
    expect(loginErrorMessage({ code: 'invalid_credentials', message: 'x' })).toBe(INVALID_CREDENTIALS_MESSAGE)
  })

  it("gives the Google hint when the message contains 'Invalid login credentials'", () => {
    expect(loginErrorMessage(new Error('Invalid login credentials'))).toBe(INVALID_CREDENTIALS_MESSAGE)
  })

  it('keeps other errors as they are', () => {
    expect(loginErrorMessage(new Error('Email not confirmed'))).toBe('Email not confirmed')
  })
})

describe('authErrorMessage', () => {
  it('surfaces the error message verbatim (weak password)', () => {
    const msg = 'Password should contain at least one character of each: abc, 123.'
    expect(authErrorMessage({ code: 'weak_password', message: msg }, 'Signup failed')).toBe(msg)
  })

  it('falls back when there is no message', () => {
    expect(authErrorMessage(null, 'Signup failed')).toBe('Signup failed')
  })
})

describe('resetRequestError', () => {
  it('says nothing when the request went through', () => {
    expect(resetRequestError(null)).toBeNull()
  })

  it('asks to wait when too many were sent', () => {
    expect(resetRequestError({ code: 'over_email_send_rate_limit' })).toMatch(/wait/)
  })
})
