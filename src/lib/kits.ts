/**
 * Trainer kits: who may see the shop, what they own, and which payment links
 * are safe to show. Server-only (uses the service-role client).
 *
 * KITS_MODE:
 * - unset / anything else = off: /kits is a 404.
 * - 'test' = admins only (ADMIN_USER_IDS), Stripe test links only. Stripe's
 *   test cards are public, so an open test shop would give the kits away.
 * - 'live' = everyone, live links only, and only kits marked cleared_for_sale.
 */
import { parseAdminIds } from '@/lib/auth/require-admin'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * The license and refund words on /kits/terms are a draft. Until a person approves
 * them and this is true, live mode shows no Buy button.
 */
export const TERMS_APPROVED: boolean = false

export type KitsMode = 'off' | 'test' | 'live'

export type KitFile = { key: string; label: string; path: string }

export type Kit = {
  slug: string
  title: string
  summary: string
  priceCents: number
  paymentLinkUrl: string | null
  files: KitFile[]
  clearedForSale: boolean
}

export function getKitsMode(): KitsMode {
  const mode = process.env.KITS_MODE
  return mode === 'test' || mode === 'live' ? mode : 'off'
}

export function canSeeKits(mode: KitsMode, userId: string | undefined): boolean {
  if (mode === 'live') return true
  if (mode === 'test') {
    return !!userId && parseAdminIds(process.env.ADMIN_USER_IDS).has(userId.toLowerCase())
  }
  return false
}

const LAB_FILE_TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  mp3: 'audio/mpeg',
}

/** The content type of a lab file, or null when the address is not a plain lab file name. */
export function labFileType(slug: string, file: string): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  const ext = /^[a-z0-9-]+\.([a-z0-9]+)$/.exec(file)?.[1]
  return (ext && LAB_FILE_TYPES[ext]) || null
}

/** Where a kit button goes: a lab opens in the browser, anything else downloads. */
export function fileHref(slug: string, file: KitFile): string {
  return file.path === `${slug}/lab/index.html`
    ? `/api/labs/${slug}/index.html`
    : `/api/kits/${slug}/${file.key}`
}

/** The buy link for this buyer, or null when the link does not belong to the current mode. */
export function buyUrl(mode: KitsMode, link: string | null, userId: string): string | null {
  if (mode === 'off' || !link?.startsWith('https://buy.stripe.com/')) return null
  const isTestLink = link.startsWith('https://buy.stripe.com/test_')
  if (isTestLink !== (mode === 'test')) return null
  const url = new URL(link)
  url.searchParams.set('client_reference_id', userId)
  return url.toString()
}

export async function fetchKits(): Promise<Kit[]> {
  const { data, error } = await createServiceClient()
    .from('kits')
    .select('slug, title, summary, price_cents, payment_link_url, files, cleared_for_sale')
    .order('sort_order')
  if (error) throw error
  return data.map((k) => ({
    slug: k.slug,
    title: k.title,
    summary: k.summary,
    priceCents: k.price_cents,
    paymentLinkUrl: k.payment_link_url,
    files: k.files as KitFile[],
    clearedForSale: k.cleared_for_sale,
  }))
}

/** Slugs this user has paid for in the current mode, refunds and open payment disputes excluded. */
export async function fetchOwnedSlugs(mode: KitsMode, userId: string): Promise<Set<string>> {
  const { data, error } = await createServiceClient()
    .from('kit_purchases')
    .select('kit_slug')
    .eq('user_id', userId)
    .eq('livemode', mode === 'live')
    .is('refunded_at', null)
    .is('disputed_at', null)
  if (error) throw error
  return new Set(data.map((p) => p.kit_slug))
}
