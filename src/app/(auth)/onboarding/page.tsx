'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { CATEGORY_CONFIG } from '@/types/guides'
import { AuthShell } from '@/components/site/AuthShell'
import type { PublicGuideCategory } from '@/types/guides'

const CATEGORIES = Object.entries(CATEGORY_CONFIG) as [PublicGuideCategory, { label: string; emoji: string }][]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [displayName, setDisplayName] = useState('')
  const [interests, setInterests] = useState<PublicGuideCategory[]>([])
  const [saving, setSaving] = useState(false)

  function toggleInterest(id: PublicGuideCategory) {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  async function finish() {
    setSaving(true)
    const destination =
      interests.length > 0 ? `/guides?tab=guides&category=${interests[0]}` : '/guides'
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push(destination)
      return
    }

    try {
      await supabase
        .from('profiles')
        .update({
          display_name: displayName || null,
          onboarding_completed: true,
        })
        .eq('id', user.id)

      toast.success("You're all set. Let's start learning!")
      router.push(destination)
    } catch {
      toast.error('Could not save your profile. You can update it later.')
      router.push(destination)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthShell
      wide
      title={step === 1 ? 'Welcome in.' : 'What interests you?'}
      subtitle={
        step === 1
          ? 'Free lessons in plain English. Two quick questions and you’re reading.'
          : 'Pick as many as you like. You can read everything later.'
      }
    >
      <p className="mb-8 text-base font-semibold text-ea-muted" aria-live="polite">
        Step {step} of 2
      </p>

      {step === 1 && (
        <div className="space-y-8">
          <div className="space-y-3">
            <Label htmlFor="display-name">What should we call you?</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Nickname or first name"
            />
          </div>
          <Button size="lg" className="w-full" onClick={() => setStep(2)}>
            Continue
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map(([id, config]) => {
              const on = interests.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleInterest(id)}
                  aria-pressed={on}
                  className={`flex min-h-[56px] items-center gap-3 rounded-2xl border-2 px-5 text-left text-base font-bold transition-colors ${
                    on ? 'border-ea-cyan bg-ea-cyan/10 text-white' : 'border-white/15 text-white/85 hover:border-white/50'
                  }`}
                >
                  <span aria-hidden="true" className="text-xl">
                    {config.emoji}
                  </span>
                  <span className="flex-1">{config.label}</span>
                  {on && <Check className="h-5 w-5 text-ea-cyan" aria-hidden="true" />}
                </button>
              )
            })}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button variant="outline" size="lg" className="sm:flex-1" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button size="lg" className="sm:flex-[2]" onClick={finish} disabled={saving}>
              {saving ? 'Setting up…' : 'Start learning'}
            </Button>
          </div>
        </div>
      )}
    </AuthShell>
  )
}
