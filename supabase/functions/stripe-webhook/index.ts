// Stripe webhook — the ONE payments integration (P5).
// Signature-verified (manual HMAC-SHA256 of the Stripe-Signature header, 5-min
// tolerance), idempotent (stripe_events insert-first ledger), fail-closed when
// STRIPE_WEBHOOK_SECRET is unset. Writes subscription state + entitlements to
// profiles and claims Founder slots (first 1000) atomically.
// verify_jwt is disabled for this function: Stripe cannot send a Supabase JWT;
// authentication IS the signature check below.
import { createClient } from 'npm:@supabase/supabase-js@2'

const encoder = new TextEncoder()

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

async function verifyStripeSignature(
  payload: string,
  sigHeader: string | null,
  secret: string,
  toleranceSec = 300
): Promise<boolean> {
  if (!sigHeader) return false
  const t = sigHeader
    .split(',')
    .find((p) => p.startsWith('t='))
    ?.slice(2)
  const v1s = sigHeader
    .split(',')
    .filter((p) => p.startsWith('v1='))
    .map((p) => p.slice(3))
  if (!t || v1s.length === 0) return false
  const ts = parseInt(t, 10)
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > toleranceSec) return false
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(`${t}.${payload}`))
  const expected = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return v1s.some((v1) => timingSafeEqual(v1, expected))
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// deno-lint-ignore no-explicit-any
type AnyObj = Record<string, any>

function subStatusToProfile(status: string): 'active' | 'past_due' | 'canceled' | 'inactive' {
  if (status === 'active' || status === 'trialing') return 'active'
  if (status === 'past_due') return 'past_due'
  if (status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired') return 'canceled'
  return 'inactive'
}

function customerIdOf(obj: AnyObj): string | null {
  const c = obj?.customer
  if (typeof c === 'string') return c
  if (c && typeof c.id === 'string') return c.id
  return null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// One-time checkout: record a paid kit. The kit is found by the payment link
// Stripe says was used, never by anything the buyer can type into the URL.
// deno-lint-ignore no-explicit-any
async function recordKitPurchase(supabase: any, session: AnyObj): Promise<void> {
  // Bank debits and similar complete first and get paid days later; those
  // arrive again as checkout.session.async_payment_succeeded.
  if (session.payment_status === 'unpaid') return
  if (typeof session.payment_link !== 'string') return

  const { data: kit, error: kitErr } = await supabase
    .from('kits')
    .select('slug')
    .eq('payment_link_id', session.payment_link)
    .maybeSingle()
  if (kitErr) throw kitErr
  if (!kit) {
    // The Stripe account can sell other things too. Not a kit, not ours.
    console.warn('[stripe-webhook] one-time payment is not for a kit', session.payment_link)
    return
  }

  const ref = session.client_reference_id
  let userId: string | null = null
  if (typeof ref === 'string' && UUID.test(ref)) {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', ref)
      .maybeSingle()
    if (error) throw error
    userId = profile?.id ?? null
  }
  if (!userId) console.error('[stripe-webhook] paid kit has no buyer account', session.id)

  const { error } = await supabase.from('kit_purchases').upsert(
    {
      checkout_session_id: session.id,
      kit_slug: kit.slug,
      user_id: userId,
      email: session.customer_details?.email ?? null,
      payment_intent_id: typeof session.payment_intent === 'string' ? session.payment_intent : null,
      livemode: session.livemode === true,
    },
    { onConflict: 'checkout_session_id', ignoreDuplicates: true }
  )
  if (error) throw error
}

// Card disputes (chargebacks). A real dispute closes the kit and a won one opens
// it again. A `warning_*` status is only a question from the bank, so it changes nothing.
// Stripe can send events late or twice, so anything older than the last one is ignored.
// deno-lint-ignore no-explicit-any
async function recordKitDispute(supabase: any, dispute: AnyObj, sentAt: string): Promise<void> {
  if (typeof dispute.payment_intent !== 'string' || typeof dispute.status !== 'string') return
  if (dispute.status.startsWith('warning_')) return
  const { data: purchase, error: findErr } = await supabase
    .from('kit_purchases')
    .select('checkout_session_id, dispute_event_at')
    .eq('payment_intent_id', dispute.payment_intent)
    .maybeSingle()
  if (findErr) throw findErr
  if (!purchase) {
    // Can also be a payment that was not for a kit. Someone has to look.
    console.error('[stripe-webhook] dispute matches no kit purchase', dispute.payment_intent)
    return
  }
  if (purchase.dispute_event_at && new Date(purchase.dispute_event_at) > new Date(sentAt)) return
  const { error } = await supabase
    .from('kit_purchases')
    .update({ disputed_at: dispute.status === 'won' ? null : sentAt, dispute_event_at: sentAt })
    .eq('checkout_session_id', purchase.checkout_session_id)
  if (error) throw error
}

/** Runs a kit event. Returns false when the event is not about a kit payment. */
// deno-lint-ignore no-explicit-any
async function handleKitEvent(supabase: any, event: AnyObj): Promise<boolean> {
  const obj: AnyObj = event.data?.object ?? {}
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      // A one-time payment must never touch the subscription's customer link.
      if (obj.mode !== 'payment') return false
      await recordKitPurchase(supabase, obj)
      return true

    case 'charge.refunded': {
      // `refunded` is true only for a full refund; a partial one keeps the kit.
      if (obj.refunded !== true || typeof obj.payment_intent !== 'string') return true
      const { data: purchase, error: findErr } = await supabase
        .from('kit_purchases')
        .select('checkout_session_id')
        .eq('payment_intent_id', obj.payment_intent)
        .maybeSingle()
      if (findErr) throw findErr
      if (!purchase) {
        console.error('[stripe-webhook] refund matches no kit purchase', obj.payment_intent)
        return true
      }
      const { error } = await supabase
        .from('kit_purchases')
        .update({ refunded_at: new Date().toISOString() })
        .eq('checkout_session_id', purchase.checkout_session_id)
        .is('refunded_at', null)
      if (error) throw error
      return true
    }

    case 'charge.dispute.created':
    case 'charge.dispute.updated':
    case 'charge.dispute.closed':
      await recordKitDispute(supabase, obj, new Date(event.created * 1000).toISOString())
      return true

    default:
      return false
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const secret = getWebhookSecret()
  if (!secret) return new Response('Webhook not configured', { status: 503 }) // fail closed

  const payload = await req.text()
  const valid = await verifyStripeSignature(payload, req.headers.get('stripe-signature'), secret)
  if (!valid) return new Response('Invalid signature', { status: 400 })

  let event: AnyObj
  try {
    event = JSON.parse(payload)
  } catch {
    return new Response('Bad payload', { status: 400 })
  }
  if (typeof event?.id !== 'string' || typeof event?.type !== 'string') {
    return new Response('Bad event', { status: 400 })
  }

  // Admin client on the per-consumer secret key named 'stripe_webhook' (sb_secret_...).
  // The legacy service_role key is being deactivated; fail closed if the key is missing.
  const adminKey = getAdminKey()
  if (!adminKey) return new Response('Admin key not configured', { status: 503 })
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, adminKey)

  // Kit events are safe to run twice, so they run before the ledger below. If this
  // function is cut off halfway, Stripe's retry still records what the buyer paid for.
  try {
    if (await handleKitEvent(supabase, event)) {
      await supabase
        .from('stripe_events')
        .upsert({ id: event.id, type: event.type }, { onConflict: 'id', ignoreDuplicates: true })
      return json({ received: true })
    }
  } catch (e) {
    console.error('[stripe-webhook] kit event error:', e)
    return new Response('Handler error', { status: 500 })
  }

  // Idempotency: first writer wins; duplicates ack without reprocessing.
  const { error: ledgerErr } = await supabase
    .from('stripe_events')
    .insert({ id: event.id, type: event.type })
  if (ledgerErr) {
    if ((ledgerErr as AnyObj).code === '23505') return json({ received: true, duplicate: true })
    console.error('[stripe-webhook] ledger error:', ledgerErr)
    return new Response('Ledger error', { status: 500 })
  }

  try {
    const obj: AnyObj = event.data?.object ?? {}

    switch (event.type) {
      case 'checkout.session.completed': {
        // Link the Stripe customer to the Supabase user.
        // Payment Link buy button appends ?client_reference_id=<user.id>.
        const customerId = customerIdOf(obj)
        let profileId: string | null =
          typeof obj.client_reference_id === 'string' ? obj.client_reference_id : null
        if (!profileId) {
          const email = obj.customer_details?.email ?? obj.customer_email
          if (email) {
            const { data: p } = await supabase
              .from('profiles')
              .select('id')
              .eq('email', email)
              .maybeSingle()
            profileId = p?.id ?? null
          }
        }
        if (profileId && customerId) {
          await supabase
            .from('profiles')
            .update({ stripe_customer_id: customerId })
            .eq('id', profileId)
        } else {
          console.warn('[stripe-webhook] checkout completed but could not link customer', {
            hasProfile: !!profileId,
            hasCustomer: !!customerId,
          })
        }
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const customerId = customerIdOf(obj)
        if (!customerId) break
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, is_founder, subscription_tier')
          .eq('stripe_customer_id', customerId)
          .maybeSingle()
        if (!profile) {
          console.warn('[stripe-webhook] subscription event for unknown customer', customerId)
          break
        }

        const deleted = event.type === 'customer.subscription.deleted'
        const status = deleted ? 'canceled' : subStatusToProfile(String(obj.status ?? ''))
        const active = status === 'active'
        const periodEnd =
          typeof obj.current_period_end === 'number'
            ? new Date(obj.current_period_end * 1000).toISOString()
            : null

        const updates: AnyObj = {
          subscription_status: status,
          current_period_end: periodEnd,
          subscription_tier: active ? 'pro' : deleted ? 'free' : profile.subscription_tier,
        }

        // Founder cohort: first activation claims one of the first 1000 slots.
        if (active && !profile.is_founder) {
          const { data: claimed, error: claimErr } = await supabase.rpc('claim_founder_slot')
          if (claimErr) console.error('[stripe-webhook] claim_founder_slot error:', claimErr)
          if (claimed === true) updates.is_founder = true
        }

        await supabase.from('profiles').update(updates).eq('id', profile.id)
        break
      }

      case 'invoice.paid': {
        const customerId = customerIdOf(obj)
        if (!customerId) break
        await supabase
          .from('profiles')
          .update({ subscription_status: 'active' })
          .eq('stripe_customer_id', customerId)
        break
      }

      case 'invoice.payment_failed': {
        const customerId = customerIdOf(obj)
        if (!customerId) break
        await supabase
          .from('profiles')
          .update({ subscription_status: 'past_due' })
          .eq('stripe_customer_id', customerId)
        break
      }

      default:
        // Acknowledged but not handled — keep the ledger row so retries no-op.
        break
    }

    return json({ received: true })
  } catch (e) {
    console.error('[stripe-webhook] handler error:', e)
    // Release the ledger row so Stripe's retry can reprocess this event.
    await supabase.from('stripe_events').delete().eq('id', event.id)
    return new Response('Handler error', { status: 500 })
  }
})

function getWebhookSecret(): string {
  return Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? ''
}

// SUPABASE_SECRET_KEYS is a JSON object of all project secret keys, keyed by name.
function getAdminKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')
    return typeof keys?.stripe_webhook === 'string' ? keys.stripe_webhook : ''
  } catch {
    return ''
  }
}
