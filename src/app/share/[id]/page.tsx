import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { isTutorEnabled } from '@/lib/tutor/flag'
import { buttonVariants } from '@/components/ui/button'

// Public share page for an Ada answer (shares table is public-read by link).
export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function getShare(id: string) {
  if (!UUID_RE.test(id)) return null
  const supabase = createClient()
  const { data } = await supabase
    .from('shares')
    .select('id, question, answer, created_at')
    .eq('id', id)
    .maybeSingle()
  return data
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const share = await getShare(params.id)
  if (!share) return { title: 'Ada — ET AI Academy' }
  const q = share.question.slice(0, 90)
  return {
    title: `Ada answers: ${q} · ET AI Academy`,
    description: share.answer.slice(0, 160),
    openGraph: {
      title: `Ada answers: ${q}`,
      description: share.answer.slice(0, 200),
      type: 'article',
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function SharePage({ params }: { params: { id: string } }) {
  const share = await getShare(params.id)
  if (!share) notFound()

  return (
    <main className="mx-auto max-w-[680px] px-5 pb-8 pt-14 sm:pt-20">
      <p className="text-base font-bold text-ea-cyan">Ada, the ELI-5 AI tutor</p>

      <div className="mt-6 rounded-3xl border border-white/10 bg-ea-raised px-7 py-6">
        <p className="text-base text-ea-muted">Someone asked</p>
        <p className="ea-heading mt-2 text-2xl text-white">{share.question}</p>
      </div>

      <div className="mt-4 rounded-3xl border border-ea-cyan/30 bg-ea-card px-7 py-6 shadow-glow-sm">
        <p className="text-base text-ea-cyan">Ada explained</p>
        <p className="mt-3 whitespace-pre-wrap text-lg leading-[1.75] text-white">{share.answer}</p>
      </div>

      <div className="mt-14">
        <p className="ea-heading text-3xl text-white">Got your own question?</p>
        <p className="mt-3 text-lg text-ea-body">Every lesson in the library is free and written in plain English.</p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          {isTutorEnabled() && (
            <Link href="/signup" className={buttonVariants({ size: 'lg' })}>
              Ask Ada free
            </Link>
          )}
          <Link
            href="/guides"
            className={buttonVariants({ variant: isTutorEnabled() ? 'outline' : 'default', size: 'lg' })}
          >
            Browse the library
          </Link>
        </div>
      </div>
    </main>
  )
}
