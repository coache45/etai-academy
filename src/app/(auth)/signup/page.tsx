'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Zap } from 'lucide-react'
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
    <div className="min-h-screen bg-[#FBF8F1] dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-[#C9A84C] rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-[#1B2A4A]" />
            </div>
            <span className="font-bold text-xl text-[#1B2A4A] dark:text-white">ET AI Academy</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#1B2A4A] dark:text-white">
            Let&apos;s build something.
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Learn anything. Understand everything. Free to start.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <Button
            variant="outline"
            className="w-full mb-4 gap-2"
            onClick={handleGoogleSignup}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-xs text-gray-400 bg-white dark:bg-gray-800 px-2">
              or create account
            </div>
          </div>

          {notice && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-[#C9A84C] bg-[#FBF8F1] dark:bg-gray-900 p-3 text-sm text-[#1B2A4A] dark:text-white"
            >
              {notice === 'existing' ? (
                <>
                  {EXISTING_ACCOUNT_MESSAGE}{' '}
                  <Link href="/login" className="underline decoration-[#C9A84C] decoration-2 underline-offset-4 font-semibold">
                    Go to sign in
                  </Link>
                </>
              ) : (
                CONFIRM_EMAIL_MESSAGE
              )}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
                minLength={8}
                className="mt-1"
              />
            </div>
            <Button
              type="submit"
              variant="gold"
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-4">
            By signing up, you agree to our Terms and Privacy Policy.
          </p>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-3">
            Already have an account?{' '}
            <Link href="/login" className="text-[#1B2A4A] underline decoration-[#C9A84C] decoration-2 underline-offset-4 hover:text-[#C9A84C] font-semibold dark:text-[#C9A84C]">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
