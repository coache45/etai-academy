import Link from 'next/link'
import { notFound } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { buyUrl, canSeeKits, fetchKits, fetchOwnedSlugs, fileHref, getKitsMode, TERMS_APPROVED } from '@/lib/kits'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Shop — ET AI Academy',
  description: 'Things to download, print and use, at home or at work.',
}

const dollars = (cents: number) =>
  (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 ? 2 : 0,
  })

export default async function KitsPage({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  const mode = getKitsMode()
  if (mode === 'off') notFound()

  const {
    data: { user },
  } = await createClient().auth.getUser()
  if (!canSeeKits(mode, user?.id)) notFound()

  const canBuy = mode === 'test' || TERMS_APPROVED
  const owned = user ? await fetchOwnedSlugs(mode, user.id) : new Set<string>()
  const kits = (await fetchKits()).filter((k) => mode === 'test' || k.clearedForSale || owned.has(k.slug))

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <h1 className="ea-display text-5xl text-white sm:text-7xl">Shop</h1>
      <p className="mt-5 max-w-xl text-xl leading-relaxed text-ea-body">
        Things to download, print and use, at home or at work.
      </p>

      {mode === 'test' && (
        <p className="mt-8 rounded-3xl border border-ea-gold/60 p-6 text-lg text-ea-gold">
          Test mode. Only admins can see this page, and no real card is charged.
        </p>
      )}
      {(await searchParams).paid && (
        <p role="status" className="mt-8 rounded-3xl border border-ea-cyan/40 p-6 text-lg text-white">
          Thank you! Your download buttons show up below. If you don&apos;t see them yet, wait a minute and
          refresh this page.
        </p>
      )}

      {kits.length === 0 && <p className="mt-12 text-lg text-ea-body">Nothing here yet. Check back soon.</p>}

      <ul className="mt-12 grid gap-6 md:grid-cols-2">
        {kits.map((kit) => {
          const buy = user && canBuy ? buyUrl(mode, kit.paymentLinkUrl, user.id) : null
          return (
            <li key={kit.slug} className="ea-card flex flex-col p-8">
              <h2 className="ea-heading text-2xl text-white">{kit.title}</h2>
              <p className="mt-3 flex-1 text-lg text-ea-body">{kit.summary}</p>
              {owned.has(kit.slug) ? (
                <div className="mt-6 flex flex-wrap gap-3">
                  {kit.files.map((f) => (
                    <a
                      key={f.key}
                      href={fileHref(kit.slug, f)}
                      className={buttonVariants({ variant: 'outline' })}
                    >
                      {f.label}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <span className="text-2xl font-bold text-white">{dollars(kit.priceCents)}</span>
                  {!user ? (
                    <Link href="/login" className={buttonVariants({ size: 'lg' })}>
                      Sign in to buy
                    </Link>
                  ) : buy ? (
                    <a href={buy} className={buttonVariants({ size: 'lg' })}>
                      Buy now
                    </a>
                  ) : (
                    <span className="text-lg text-ea-muted">Not ready to buy yet</span>
                  )}
                  <p className="w-full text-base text-ea-muted">
                    A download, not a mailed item. Buyers must be 18 or older.{' '}
                    <Link href="/kits/terms" className="font-bold text-white underline underline-offset-4">
                      License and refunds
                    </Link>
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </main>
  )
}
