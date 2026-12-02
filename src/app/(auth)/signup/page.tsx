'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import {
  signupOutcome,
  authErrorMessage,
  EXISTING_ACCOUNT_MESSAGE,
  CONFIRM_EMAIL_MESSAGE,
} from '@/lib/auth/messages'
import { AuthShell, GoogleButton, OrDivider } from '@/components/site/AuthShell'
import InAppBrowserNotice from '@/components/site/InAppBrowserNotice'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<'existing' | 'confirm-email' | null>(null)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    setNotice(null)
    const supabase = createClient()

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
      const outcome = signupOutcome(data, error)
      if (outcome === 'existing' || outcome === 'confirm-email') {
        setNotice(outcome)
        return
      }
      router.push('/onboarding')
    } catch (error: unknown) {
      toast.error(authErrorMessage(error, 'Signup failed'))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSignup() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <AuthShell title="Join the Academy." subtitle="Free. Save your progress and pick up where you left off.">
      <InAppBrowserNotice />
      <GoogleButton onClick={handleGoogleSignup} />

      <OrDivider label="or sign up with email" />

      {notice && (
        <div role="status" className="mb-6 rounded-2xl border border-ea-cyan/50 bg-black p-5 text-base text-white">
          {notice === 'existing' ? (
            <>
              {EXISTING_ACCOUNT_MESSAGE}{' '}
              <Link href="/login" className="font-bold underline decoration-ea-cyan decoration-2 underline-offset-4">
                Go to sign in
              </Link>
            </>
          ) : (
            CONFIRM_EMAIL_MESSAGE
          )}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="name">Your name</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First and last name"
            required
          />
        </div>
        <div className="space-y-3">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="space-y-3">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            minLength={8}
          />
        </div>
        <Button type="submit" variant="outline" className="w-full" disabled={loading}>
          {loading ? 'Creating your account…' : 'Create account with email'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ea-muted">
        By signing up, you agree to our Terms and{' '}
        <Link href="/trust" className="underline underline-offset-4 hover:text-white">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="mt-6 text-center text-base text-ea-body">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
