import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { buttonVariants } from '@/components/ui/button'

// Public certificate page (cert_shares is public-read by link).
export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function getCert(id: string) {
  if (!UUID_RE.test(id)) return null
  const supabase = createClient()
  const { data } = await supabase
    .from('cert_shares')
    .select('id, label, emoji, learner_name, awarded_at')
    .eq('id', id)
    .maybeSingle()
  return data
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const cert = await getCert(params.id)
  if (!cert) return { title: 'Certificate · ET AI Academy' }
  return {
    title: `${cert.learner_name} — ${cert.label} · ET AI Academy`,
    description: `Certificate of Achievement: ${cert.label}, earned at ET AI Academy — Bringing AI Down to Earth.`,
    openGraph: {
      title: `${cert.learner_name} earned ${cert.label}`,
      description: 'Certificate of Achievement · ET AI Academy — Bringing AI Down to Earth.',
      type: 'article',
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function CertificatePage({ params }: { params: { id: string } }) {
  const cert = await getCert(params.id)
  if (!cert) notFound()

  const date = new Date(cert.awarded_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-5 pb-8 pt-14 sm:pt-20">
      {/* The certificate */}
      <div className="w-full rounded-[2rem] border border-ea-cyan/40 bg-ea-card px-8 py-14 text-center shadow-glow sm:px-14">
        <p className="text-base font-bold text-white">ET AI Academy</p>
        <h1 className="ea-display mt-3 text-4xl text-white sm:text-5xl">Certificate of Achievement</h1>

        <div className="mt-10 text-7xl" aria-hidden="true">
          {cert.emoji}
        </div>
        <p className="mt-6 text-base text-ea-muted">Awarded to</p>
        <p className="ea-heading mt-2 text-4xl text-ea-cyan sm:text-5xl">{cert.learner_name}</p>
        <p className="mt-6 text-xl text-ea-body">
          for reaching <span className="font-bold text-white">{cert.label}</span> on the Academy Ladder
        </p>
        <p className="mt-6 text-base text-ea-muted">{date}</p>

        <div className="mx-auto mt-10 h-px w-2/3 bg-white/15" />
        <p className="mt-6 text-base text-ea-muted">Bringing AI Down to Earth, one lesson at a time</p>
      </div>

      {/* CTA */}
      <div className="mt-14 text-center">
        <p className="text-lg text-ea-body">Earn yours. Free, in plain English.</p>
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row">
          <Link href="/signup" className={buttonVariants({ size: 'lg' })}>
            Start learning free
          </Link>
          <Link href="/guides" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Browse the library
          </Link>
        </div>
      </div>
    </main>
  )
}
