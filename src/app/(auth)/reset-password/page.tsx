'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { authErrorMessage } from '@/lib/auth/messages'
import { AuthShell } from '@/components/site/AuthShell'

/** Opened from the emailed link, which signs the person in first. The middleware keeps everyone else out. */
export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      // Anyone else who was signed in to this account has to sign in again.
      await supabase.auth.signOut({ scope: 'others' })
      toast.success('Your new password is saved.')
      router.push('/guides')
    } catch (error: unknown) {
      toast.error(authErrorMessage(error, 'That did not save. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Set a new password." subtitle="At least 8 characters. Three or four random words work well.">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label className="flex min-h-[48px] items-center gap-3 text-base text-ea-body">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-5 w-5" />
            Show password
          </label>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving…' : 'Save and sign in'}
        </Button>
      </form>
    </AuthShell>
  )
}
