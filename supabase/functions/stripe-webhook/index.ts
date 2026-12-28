// Stripe webhook — the ONE payments integration (P5).
// Signature-verified (manual HMAC-SHA256 of the Stripe-Signature header, 5-min
// tolerance), fail-closed when STRIPE_WEBHOOK_SECRET is unset. The database functions
// it calls (20261228_payment_order.sql) are safe to run twice and in any order, so a
// repeated, late or cut-off message still ends in the right state.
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

function customerIdOf(obj: AnyObj): string | null {
  const c = obj?.customer
  if (typeof c === 'string') return c
  if (c && typeof c.id === 'string') return c.id
  return null
}

const iso = (seconds: number): string => new Date(seconds * 1000).toISOString()

/** Saves what one Stripe message says. Throws when it could not be saved, so Stripe tries again. */
// deno-lint-ignore no-explicit-any
async function handleEvent(supabase: any, event: AnyObj): Promise<void> {
  const obj: AnyObj = event.data?.object ?? {}
  const call = async (name: string, args: AnyObj) => {
    const { data, error } = await supabase.rpc(name, args)
    if (error) throw error
    return data
  }
  const buyer = {
    p_ref: typeof obj.client_reference_id === 'string' ? obj.client_reference_id : null,
    p_email: obj.customer_details?.email ?? obj.customer_email ?? null,
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      if (obj.mode === 'subscription') {
        const customer = customerIdOf(obj)
        if (!customer || !(await call('link_stripe_customer', { p_customer: customer, ...buyer }))) {
          console.error('[stripe-webhook] subscription checkout has no buyer account', obj.id)
        }
        return
      }
      // Bank debits and similar complete first and get paid days later; those
      // arrive again as checkout.session.async_payment_succeeded.
      if (obj.mode !== 'payment' || obj.payment_status === 'unpaid') return
      // The kit is found by the payment link Stripe says was used, never by
      // anything the buyer can type into the URL.
      if (typeof obj.payment_link !== 'string') return
      const result = await call('record_kit_purchase', {
        p_session: obj.id,
        p_link: obj.payment_link,
        ...buyer,
        p_intent: typeof obj.payment_intent === 'string' ? obj.payment_intent : null,
        p_livemode: obj.livemode === true,
      })
      if (result === 'not_a_kit') console.warn('[stripe-webhook] one-time payment is not for a kit', obj.payment_link)
      if (result === 'no_buyer') console.error('[stripe-webhook] paid kit has no buyer account', obj.id)
      return
    }

    case 'charge.refunded': {
      // `refunded` is true only for a full refund; a partial one keeps the kit.
      if (obj.refunded !== true || typeof obj.payment_intent !== 'string') return
      const matched = await call('record_refund', { p_intent: obj.payment_intent, p_sent_at: iso(event.created) })
      // Kept in case the purchase is late.
      if (!matched) console.warn('[stripe-webhook] refund matches no kit purchase yet', obj.payment_intent)
      return
    }

    // Card disputes (chargebacks). A real dispute closes the kit and a won one opens
    // it again. A `warning_*` status is only a question from the bank, so it changes nothing.
    case 'charge.dispute.created':
    case 'charge.dispute.updated':
    case 'charge.dispute.closed': {
      if (typeof obj.id !== 'string' || typeof obj.payment_intent !== 'string' || typeof obj.status !== 'string') return
      if (obj.status.startsWith('warning_')) return
      const matched = await call('record_dispute', {
        p_id: obj.id,
        p_intent: obj.payment_intent,
        p_status: obj.status,
        p_sent_at: iso(event.created),
      })
      if (!matched) console.error('[stripe-webhook] dispute matches no kit purchase', obj.payment_intent)
      return
    }

    // Stripe sends one of these whenever a renewal is paid, fails or is canceled,
    // so invoice messages are not needed.
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const customer = customerIdOf(obj)
      if (!customer || typeof obj.id !== 'string') return
      const item = obj.items?.data?.[0]
      // Newer Stripe versions keep the end date on the item.
      const end = item?.current_period_end ?? obj.current_period_end
      const result = await call('record_subscription', {
        p_id: obj.id,
        p_customer: customer,
        p_price: item?.price?.id ?? null,
        p_status: event.type === 'customer.subscription.deleted' ? 'canceled' : String(obj.status ?? ''),
        p_period_end: typeof end === 'number' ? iso(end) : null,
        p_livemode: obj.livemode === true,
        p_sent_at: iso(event.created),
      })
      if (result === 'unknown_price') console.error('[stripe-webhook] subscription price is not set up', item?.price?.id)
      // Normal when this message beats the checkout message. The checkout one then finishes the job.
      if (result === 'no_buyer') console.warn('[stripe-webhook] subscription has no buyer account yet', customer)
      return
    }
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
  if (typeof event?.id !== 'string' || typeof event?.type !== 'string' || !Number.isFinite(event?.created)) {
    return new Response('Bad event', { status: 400 })
  }

  // Admin client on the per-consumer secret key named 'stripe_webhook' (sb_secret_...).
  // The legacy service_role key is being deactivated; fail closed if the key is missing.
  const adminKey = getAdminKey()
  if (!adminKey) return new Response('Admin key not configured', { status: 503 })
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, adminKey)

  try {
    await handleEvent(supabase, event)
    // A record of what arrived. Access never depends on it.
    const { error } = await supabase
      .from('stripe_events')
      .upsert({ id: event.id, type: event.type }, { onConflict: 'id', ignoreDuplicates: true })
    if (error) console.error('[stripe-webhook] could not note the event:', error)
    return json({ received: true })
  } catch (e) {
    console.error('[stripe-webhook] handler error:', e)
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
