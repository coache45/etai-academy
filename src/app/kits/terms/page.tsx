import Link from 'next/link'
import { notFound } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { canSeeKits, getKitsMode } from '@/lib/kits'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'License and refunds — ET AI Academy',
  description: 'What you can do with your download, and how to get your money back.',
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="ea-heading text-2xl text-white sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-4 text-lg leading-[1.75] text-ea-body">{children}</div>
    </section>
  )
}

/** Same door as the shop: a 404 for anyone who cannot see /kits. */
export default async function KitTermsPage() {
  const mode = getKitsMode()
  if (mode === 'off') notFound()

  const {
    data: { user },
  } = await createClient().auth.getUser()
  if (!canSeeKits(mode, user?.id)) notFound()

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <div className="max-w-[680px]">
        <h1 className="ea-display text-5xl text-white sm:text-6xl">License and refunds</h1>
        <p className="mt-5 text-xl text-ea-body">What you can do with your download, in plain English.</p>

        <Section title="Trainer kits">
          <p>One purchase covers one workplace, meaning one street address. A second site needs its own kit.</p>
          <p>
            You may print as many learner pages as you need there, let any trainer there run it, and edit the Word
            version for your own crew. The license does not run out.
          </p>
          <p>
            You may not resell the kit, post the files publicly, give them to another company, or put them inside
            another product. Keep the ET AI name and the source list on every copy.
          </p>
          <p>Printed pocket cards are made to be given away.</p>
          <p>
            Your edits are yours to check. Don&apos;t say ET AI, or any organization in the source list, approved your
            version.
          </p>
          <p>
            A kit is not legal advice, a company policy, or approval of any AI tool. A teach-back record shows one
            conversation on one day. It is not a certificate. Your company&apos;s rule wins wherever it is stricter.
          </p>
        </Section>

        <Section title="Updates">
          <p>
            Updates that fix mistakes are free. Your download buttons always give you the newest version. If you find
            a mistake, write to us and we will fix it.
          </p>
        </Section>

        <Section title="Refunds">
          <p>
            If it isn&apos;t right for you, email{' '}
            <a
              href="mailto:academy@etaiworld.ai"
              className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4"
            >
              academy@etaiworld.ai
            </a>{' '}
            within 30 days for a full refund. Your download buttons turn off, and we ask you to delete the files.
          </p>
        </Section>

        <div className="mt-16">
          <Link href="/kits" className={buttonVariants({ size: 'lg' })}>
            Back to the shop
          </Link>
        </div>
      </div>
    </main>
  )
}
