import { createHmac } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const BUYER = '11111111-1111-4111-8111-111111111111'
const SECRET = 'signing-secret-for-tests'

type Row = Record<string, unknown>
const h = vi.hoisted(() => ({ db: {} as Record<string, Record<string, unknown>[]>, failUpsert: false }))

// A tiny in-memory stand-in for the Supabase client, enough for the handler.
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: async () => ({ data: false, error: null }),
    from: (table: string) => {
      const rows = (h.db[table] ??= [])
      const tests: ((r: Row) => boolean)[] = []
      let run = () => {}
      const hits = () => rows.filter((r) => tests.every((t) => t(r)))
      const where = (c: string, v: unknown) => (tests.push((r) => r[c] === v), q)
      const q = {
        select: () => q,
        eq: where,
        is: where,
        maybeSingle: async () => ({ data: hits()[0] ?? null, error: null }),
        insert: async (row: Row) => {
          if (rows.some((r) => r.id === row.id)) return { error: { code: '23505' } }
          rows.push(row)
          return { error: null }
        },
        upsert: async (row: Row) => {
          if (h.failUpsert) return { error: new Error('db down') }
          const key = table === 'stripe_events' ? 'id' : 'checkout_session_id'
          if (!rows.some((r) => r[key] === row[key])) rows.push(row)
          return { error: null }
        },
        update: (v: Row) => ((run = () => hits().forEach((r) => Object.assign(r, v))), q),
        delete: () => ((run = () => hits().forEach((r) => rows.splice(rows.indexOf(r), 1))), q),
        then: (ok: (r: unknown) => unknown) => {
          run()
          return Promise.resolve({ error: null }).then(ok)
        },
      }
      return q
    },
  }),
}))

let handler: (req: Request) => Promise<Response>

beforeAll(async () => {
  const env: Record<string, string> = {
    STRIPE_WEBHOOK_SECRET: SECRET,
    SUPABASE_URL: 'http://localhost',
    SUPABASE_SECRET_KEYS: JSON.stringify({ stripe_webhook: 'test' }),
  }
  vi.stubGlobal('Deno', {
    env: { get: (k: string) => env[k] },
    serve: (fn: typeof handler) => (handler = fn),
  })
  // Computed path: the function is Deno code, outside the app's type check.
  const file = '../../supabase/functions/stripe-webhook/index.ts'
  await import(/* @vite-ignore */ file)
})

beforeEach(() => {
  h.failUpsert = false
  h.db = {
    stripe_events: [],
    kits: [{ slug: 'one', payment_link_id: 'plink_one' }],
    kit_purchases: [],
    profiles: [{ id: BUYER, email: 'buyer@example.com', stripe_customer_id: 'cus_pro' }],
  }
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

let n = 0
function send(type: string, object: Row, { id = `evt_${++n}`, secret = SECRET, created = n } = {}) {
  const body = JSON.stringify({ id, type, created, data: { object } })
  const t = Math.floor(Date.now() / 1000)
  const v1 = createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')
  return handler(
    new Request('http://localhost', { method: 'POST', body, headers: { 'stripe-signature': `t=${t},v1=${v1}` } })
  )
}
const session = (extra: Row = {}): Row => ({
  id: 'cs_1',
  mode: 'payment',
  payment_status: 'paid',
  payment_link: 'plink_one',
  payment_intent: 'pi_1',
  client_reference_id: BUYER,
  customer: 'cus_other',
  customer_details: { email: 'buyer@example.com' },
  livemode: false,
  ...extra,
})

describe('stripe webhook: kits', () => {
  it('records a paid kit for the buyer and leaves their subscription link alone', async () => {
    expect((await send('checkout.session.completed', session())).status).toBe(200)
    expect(h.db.kit_purchases).toEqual([
      expect.objectContaining({ kit_slug: 'one', user_id: BUYER, payment_intent_id: 'pi_1', livemode: false }),
    ])
    expect(h.db.profiles[0].stripe_customer_id).toBe('cus_pro')
  })

  it('refuses a forged message', async () => {
    const res = await send('checkout.session.completed', session(), { secret: 'wrong' })
    expect(res.status).toBe(400)
    expect(h.db.kit_purchases).toEqual([])
  })

  it('records one purchase when Stripe sends the message twice', async () => {
    await send('checkout.session.completed', session(), { id: 'evt_same' })
    await send('checkout.session.completed', session(), { id: 'evt_same' })
    await send('checkout.session.completed', session())
    expect(h.db.kit_purchases).toHaveLength(1)
  })

  it('waits for a slow payment to clear', async () => {
    await send('checkout.session.completed', session({ payment_status: 'unpaid' }))
    expect(h.db.kit_purchases).toEqual([])
    await send('checkout.session.async_payment_succeeded', session())
    expect(h.db.kit_purchases).toHaveLength(1)
  })

  it('ignores other one-time sales on the same Stripe account', async () => {
    for (const payment_link of ['plink_else', null]) {
      expect((await send('checkout.session.completed', session({ payment_link }))).status).toBe(200)
    }
    expect(h.db.kit_purchases).toEqual([])
    expect(h.db.profiles[0].stripe_customer_id).toBe('cus_pro')
  })

  it('keeps the record when the buyer id is missing, unknown or not an id', async () => {
    const refs = [null, '22222222-2222-4222-8222-222222222222', 'x,or(1)']
    for (const client_reference_id of refs) {
      await send('checkout.session.completed', session({ id: `cs_${client_reference_id}`, client_reference_id }))
    }
    expect(h.db.kit_purchases.map((p) => p.user_id)).toEqual([null, null, null])
  })

  it('lets Stripe retry when the purchase could not be saved', async () => {
    h.failUpsert = true
    expect((await send('checkout.session.completed', session(), { id: 'evt_r' })).status).toBe(500)
    h.failUpsert = false
    expect((await send('checkout.session.completed', session(), { id: 'evt_r' })).status).toBe(200)
    expect(h.db.kit_purchases).toHaveLength(1)
  })

  it('takes the kit back on a full refund only', async () => {
    h.db.kit_purchases = [{ checkout_session_id: 'cs_1', payment_intent_id: 'pi_1', refunded_at: null }]
    await send('charge.refunded', { payment_intent: 'pi_1', refunded: false })
    expect(h.db.kit_purchases[0].refunded_at).toBeNull()
    await send('charge.refunded', { payment_intent: 'pi_1', refunded: true })
    expect(h.db.kit_purchases[0].refunded_at).toEqual(expect.any(String))
  })
})

describe('stripe webhook: kits, when things go wrong', () => {
  it('records the kit on a retry even if the first try was cut off after the ledger', async () => {
    h.db.stripe_events = [{ id: 'evt_cut', type: 'checkout.session.completed' }]
    await send('checkout.session.completed', session(), { id: 'evt_cut' })
    expect(h.db.kit_purchases).toHaveLength(1)
  })

  it('closes the kit on a dispute and opens it again when the dispute is won', async () => {
    const row: Row = { checkout_session_id: 'cs_1', payment_intent_id: 'pi_1', refunded_at: null, disputed_at: null }
    h.db.kit_purchases = [row]
    await send('charge.dispute.created', { payment_intent: 'pi_1', status: 'needs_response' })
    expect(row.disputed_at).toEqual(expect.any(String))
    await send('charge.dispute.closed', { payment_intent: 'pi_1', status: 'won' })
    expect(row.disputed_at).toBeNull()
    await send('charge.dispute.closed', { payment_intent: 'pi_1', status: 'lost' })
    expect(row.disputed_at).toEqual(expect.any(String))
    expect(row.refunded_at).toBeNull()
  })

  it('ignores an old dispute message that arrives after the win', async () => {
    const row: Row = { checkout_session_id: 'cs_1', payment_intent_id: 'pi_1', refunded_at: null, disputed_at: null }
    h.db.kit_purchases = [row]
    await send('charge.dispute.created', { payment_intent: 'pi_1', status: 'needs_response' }, { created: 100 })
    await send('charge.dispute.closed', { payment_intent: 'pi_1', status: 'won' }, { created: 200 })
    await send('charge.dispute.created', { payment_intent: 'pi_1', status: 'needs_response' }, { created: 100 })
    await send('charge.dispute.updated', { payment_intent: 'pi_1', status: 'under_review' }, { created: 150 })
    expect(row.disputed_at).toBeNull()
  })

  it('leaves the kit open when the bank only asks a question, or the payment is someone else’s', async () => {
    const row: Row = { checkout_session_id: 'cs_1', payment_intent_id: 'pi_1', refunded_at: null, disputed_at: null }
    h.db.kit_purchases = [row]
    await send('charge.dispute.created', { payment_intent: 'pi_1', status: 'warning_needs_response' })
    await send('charge.dispute.created', { payment_intent: 'pi_2', status: 'needs_response' })
    expect(row.disputed_at).toBeNull()
  })
})

describe('stripe webhook: subscriptions', () => {
  it('still links the customer on a subscription checkout', async () => {
    await send('checkout.session.completed', session({ mode: 'subscription', customer: 'cus_new' }))
    expect(h.db.profiles[0].stripe_customer_id).toBe('cus_new')
    expect(h.db.kit_purchases).toEqual([])
  })
})
