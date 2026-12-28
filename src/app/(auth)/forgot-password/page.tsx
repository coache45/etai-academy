'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { RESET_SENT_MESSAGE, resetRequestError } from '@/lib/auth/messages'
import { AuthShell } from '@/components/site/AuthShell'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback`,
      })
      const message = resetRequestError(error)
      if (message) toast.error(message)
      else setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="It happens. We'll email you a link to set a new one.">
      {sent ? (
        <p role="status" className="rounded-2xl border border-ea-cyan/50 bg-black p-5 text-base text-white">
          {RESET_SENT_MESSAGE}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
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
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Sending…' : 'Email me a link'}
          </Button>
        </form>
      )}

      <p className="mt-8 text-center text-base text-ea-body">
        Joined with Google? You don&apos;t need a password.{' '}
        <Link href="/login" className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  )
}
