'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { LINK_FAILED_MESSAGE, loginErrorMessage } from '@/lib/auth/messages'
import { AuthShell, GoogleButton, OrDivider } from '@/components/site/AuthShell'
import InAppBrowserNotice from '@/components/site/InAppBrowserNotice'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const [linkFailed, setLinkFailed] = useState(false)

  // /auth/callback sends people here when an emailed link or Google sign-in did not work.
  useEffect(() => {
    setLinkFailed(new URLSearchParams(window.location.search).has('error'))
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      router.push('/guides')
    } catch (error: unknown) {
      toast.error(loginErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleLogin() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <AuthShell title="Welcome back." subtitle="Pick up where you left off.">
      <InAppBrowserNotice />
      {linkFailed && (
        <p role="alert" className="mb-6 rounded-2xl border border-ea-gold/60 bg-black p-5 text-base text-white">
          {LINK_FAILED_MESSAGE}
        </p>
      )}
      <GoogleButton onClick={handleGoogleLogin} />

      <OrDivider label="or use email" />

      <form onSubmit={handleLogin} className="space-y-6">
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
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
          />
          <Link
            href="/forgot-password"
            className="inline-flex min-h-[48px] items-center text-base text-ea-body underline underline-offset-4 hover:text-white"
          >
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" variant="outline" className="w-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in with email'}
        </Button>
      </form>

      <p className="mt-8 text-center text-base text-ea-body">
        New here?{' '}
        <Link href="/signup" className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4">
          Create a free account
        </Link>
      </p>
    </AuthShell>
  )
}
