import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The real webhook against a real Postgres (PGlite, in memory) with the real
 * payment functions from supabase/migrations. Only Stripe and the network are faked.
 */
const BUYER = '11111111-1111-4111-8111-111111111111'
const OTHER = '22222222-2222-4222-8222-222222222222'
const SECRET = 'signing-secret-for-tests'

type Row = Record<string, unknown>
const h = vi.hoisted(() => ({
  rpc: null as unknown as (name: string, args: Record<string, unknown>) => Promise<unknown>,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: async (name: string, args: Record<string, unknown>) => {
      try {
        return { data: await h.rpc(name, args), error: null }
      } catch (error) {
        return { data: null, error }
      }
    },
    from: () => ({ upsert: async () => ({ error: null }) }),
  }),
}))

const sqlFile = (name: string) => readFileSync(`supabase/migrations/${name}`, 'utf8')
const db = new PGlite()
let handler: (req: Request) => Promise<Response>
let down = false

beforeAll(async () => {
  // The parts of Supabase and of older migrations that payments touch.
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create table storage.buckets (id text primary key, name text, public boolean);
    create table public.profiles (
      id uuid primary key references auth.users(id), subscription_tier text default 'free',
      subscription_status text default 'inactive', current_period_end timestamptz,
      stripe_customer_id text, is_founder boolean not null default false);
    create table public.founder_slots (id boolean primary key, claimed int default 0, cap int default 1);
    insert into public.founder_slots (id) values (true);
  `)
  for (const f of [
    '20260721_p5_stripe_events_founder.sql',
    '20261224_kits.sql',
    '20261228_dispute_order.sql',
  ]) await db.exec(sqlFile(f))
  await db.exec('alter table public.kit_purchases add column disputed_at timestamptz')
  await db.exec(sqlFile('20261228_payment_order.sql'))

  h.rpc = async (name, args) => {
    if (down) throw new Error('db down')
    const keys = Object.keys(args)
    const { rows } = await db.query<{ r: unknown }>(
      `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`,
      Object.values(args)
    )
    return rows[0].r
  }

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
}, 60_000)

beforeEach(async () => {
  down = false
  await db.exec(`
    truncate public.kit_purchases, public.payment_refunds, public.payment_disputes, public.stripe_customers,
      public.stripe_subscriptions, public.subscription_prices, public.kits, public.profiles, auth.users cascade;
    update public.founder_slots set claimed = 0;
    insert into auth.users values ('${BUYER}', 'buyer@example.com', now()), ('${OTHER}', 'new@example.com', null);
    insert into public.profiles (id) values ('${BUYER}'), ('${OTHER}');
    insert into public.kits (slug, title, price_cents, payment_link_id) values ('one', 'One', 100, 'plink_one');
    insert into public.subscription_prices (price_id) values ('price_pro');
  `)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

let n = 0
function send(type: string, object: Row, { id = `evt_${++n}`, secret = SECRET, created = ++n } = {}) {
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
  customer: 'cus_1',
  customer_details: { email: 'someone@example.com' },
  livemode: false,
  ...extra,
})
const purchases = async () => (await db.query<Row>('select * from public.kit_purchases order by checkout_session_id')).rows
const profile = async (id = BUYER) =>
  (await db.query<Row>('select * from public.profiles where id = $1', [id])).rows[0]
/** Can the buyer open the kit? The same three checks the site makes. */
const open = async () => {
  const [p] = await purchases()
  return !!p && p.user_id === BUYER && !p.refunded_at && !p.disputed_at
}
/** Every order the messages could arrive in. */
const orders = <T,>(xs: T[]): T[][] =>
  xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]))

describe('stripe webhook: kits', () => {
  it('records a paid kit for the buyer and leaves their plan alone', async () => {
    expect((await send('checkout.session.completed', session())).status).toBe(200)
    expect(await purchases()).toEqual([
      expect.objectContaining({ kit_slug: 'one', user_id: BUYER, payment_intent_id: 'pi_1', livemode: false }),
    ])
    expect(await profile()).toMatchObject({ stripe_customer_id: null, subscription_tier: 'free' })
  })

  it('refuses a forged message', async () => {
    expect((await send('checkout.session.completed', session(), { secret: 'wrong' })).status).toBe(400)
    expect(await purchases()).toEqual([])
  })

  it('records one purchase when Stripe sends the message twice', async () => {
    await send('checkout.session.completed', session(), { id: 'evt_same' })
    await send('checkout.session.completed', session(), { id: 'evt_same' })
    await send('checkout.session.completed', session())
    expect(await purchases()).toHaveLength(1)
  })

  it('waits for a slow payment to clear', async () => {
    await send('checkout.session.completed', session({ payment_status: 'unpaid' }))
    expect(await purchases()).toEqual([])
    await send('checkout.session.async_payment_succeeded', session())
    expect(await purchases()).toHaveLength(1)
  })

  it('ignores other one-time sales on the same Stripe account', async () => {
    for (const payment_link of ['plink_else', null]) {
      expect((await send('checkout.session.completed', session({ payment_link }))).status).toBe(200)
    }
    expect(await purchases()).toEqual([])
  })

  it('finds the buyer by a confirmed email when the account id is missing', async () => {
    await send('checkout.session.completed', session({ client_reference_id: null, customer_details: { email: 'Buyer@Example.com' } }))
    expect(await open()).toBe(true)
  })

  it('keeps the record, without an owner, when nobody confirmed matches', async () => {
    const cases = [null, '33333333-3333-4333-8333-333333333333', 'x,or(1)']
    for (const client_reference_id of cases) {
      const email = 'new@example.com' // an account that never confirmed this address
      await send('checkout.session.completed', session({ id: `cs_${client_reference_id}`, client_reference_id, customer_details: { email } }))
    }
    expect((await purchases()).map((p) => p.user_id)).toEqual([null, null, null])
  })

  it('lets Stripe retry when the purchase could not be saved', async () => {
    down = true
    expect((await send('checkout.session.completed', session(), { id: 'evt_r' })).status).toBe(500)
    down = false
    expect((await send('checkout.session.completed', session(), { id: 'evt_r' })).status).toBe(200)
    expect(await purchases()).toHaveLength(1)
  })

  it('takes the kit back on a full refund only, whichever message comes first', async () => {
    await send('checkout.session.completed', session())
    await send('charge.refunded', { payment_intent: 'pi_1', refunded: false })
    expect(await open()).toBe(true)
    await send('charge.refunded', { payment_intent: 'pi_1', refunded: true })
    expect(await open()).toBe(false)

    await db.exec('truncate public.kit_purchases, public.payment_refunds, public.payment_disputes')
    await send('charge.refunded', { payment_intent: 'pi_1', refunded: true })
    await send('checkout.session.completed', session())
    expect(await open()).toBe(false)
  })

  it.each([
    ['won', true, 300],
    ['lost', false, 300],
    ['won', true, 100], // the same second as the messages before it
    ['lost', false, 100],
  ])('a dispute that is %s leaves the kit open=%s in every arrival order (at %i)', async (result, expected, closedAt) => {
    const messages: [string, Row, number][] = [
      ['checkout.session.completed', session(), 50],
      ['charge.dispute.created', { id: 'dp_1', payment_intent: 'pi_1', status: 'needs_response' }, 100],
      ['charge.dispute.updated', { id: 'dp_1', payment_intent: 'pi_1', status: 'under_review' }, closedAt === 100 ? 100 : 200],
      ['charge.dispute.closed', { id: 'dp_1', payment_intent: 'pi_1', status: result }, closedAt],
    ]
    for (const order of orders(messages)) {
      await db.exec('truncate public.kit_purchases, public.payment_refunds, public.payment_disputes')
      for (const [type, obj, created] of order) await send(type, obj, { created })
      expect(await open(), order.map((m) => m[0]).join(' > ')).toBe(expected)
    }
  })

  it('closes the kit while a dispute is open, and ignores questions and other payments', async () => {
    await send('checkout.session.completed', session())
    await send('charge.dispute.created', { id: 'dp_1', payment_intent: 'pi_1', status: 'warning_needs_response' })
    await send('charge.dispute.created', { id: 'dp_0', payment_intent: 'pi_2', status: 'needs_response' })
    expect(await open()).toBe(true)
    await send('charge.dispute.created', { id: 'dp_1', payment_intent: 'pi_1', status: 'needs_response' })
    expect(await open()).toBe(false)
  })

  it('stays closed when one of two disputes on a payment is lost', async () => {
    await send('checkout.session.completed', session())
    await send('charge.dispute.closed', { id: 'dp_1', payment_intent: 'pi_1', status: 'lost' })
    await send('charge.dispute.closed', { id: 'dp_2', payment_intent: 'pi_1', status: 'won' })
    expect(await open()).toBe(false)
  })

  it('gives the kit to a buyer who confirms their account after paying', async () => {
    const paid = session({ client_reference_id: null, customer_details: { email: 'new@example.com' } })
    await send('checkout.session.completed', paid)
    await db.exec(`update auth.users set email_confirmed_at = now() where id = '${OTHER}'`)
    await send('checkout.session.completed', paid)
    expect((await purchases()).map((p) => p.user_id)).toEqual([OTHER])
  })
})

describe('stripe webhook: subscriptions', () => {
  const END = 2_000_000_000
  const sub = (status: string, extra: Row = {}): Row => ({
    id: 'sub_1',
    customer: 'cus_1',
    status,
    items: { data: [{ price: { id: 'price_pro' }, current_period_end: END }] },
    livemode: true,
    ...extra,
  })
  const checkout = session({ mode: 'subscription', payment_link: 'plink_sub', payment_intent: null })

  it('turns Pro on in every arrival order, even within one second', async () => {
    const messages: [string, Row][] = [
      ['checkout.session.completed', checkout],
      ['customer.subscription.created', sub('incomplete')],
      ['customer.subscription.updated', sub('active')],
    ]
    for (const order of orders(messages)) {
      await db.exec('truncate public.stripe_customers, public.stripe_subscriptions')
      await db.exec(`update public.profiles set subscription_tier='free', subscription_status='inactive', stripe_customer_id=null`)
      for (const [type, obj] of order) await send(type, obj, { created: 100 })
      expect(await profile()).toMatchObject({
        subscription_tier: 'pro',
        subscription_status: 'active',
        current_period_end: new Date(END * 1000),
        stripe_customer_id: 'cus_1',
      })
    }
  })

  it('follows a late card, its recovery and a cancellation, and stays canceled', async () => {
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.updated', sub('active'), { created: 100 })
    await send('customer.subscription.updated', sub('past_due'), { created: 200 })
    expect(await profile()).toMatchObject({ subscription_tier: 'pro', subscription_status: 'past_due' })
    await send('customer.subscription.updated', sub('active'), { created: 300 })
    await send('customer.subscription.updated', sub('past_due'), { created: 200 }) // late copy
    expect(await profile()).toMatchObject({ subscription_status: 'active' })
    await send('customer.subscription.deleted', sub('canceled'), { created: 400 })
    await send('customer.subscription.updated', sub('active'), { created: 500 })
    expect(await profile()).toMatchObject({ subscription_tier: 'free', subscription_status: 'canceled' })
  })

  it('does not open Pro for a different product, and takes it back after a switch to one', async () => {
    const other = sub('active', { items: { data: [{ price: { id: 'price_other' } }] } })
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.created', other, { created: 100 })
    expect(await profile()).toMatchObject({ subscription_tier: 'free' })
    await send('customer.subscription.updated', sub('active'), { created: 200 })
    expect(await profile()).toMatchObject({ subscription_tier: 'pro' })
    await send('customer.subscription.updated', other, { created: 300 })
    expect(await profile()).toMatchObject({ subscription_tier: 'free' })
  })

  it('a second subscription ending does not end the first, and a stranger cannot take over a customer', async () => {
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.updated', sub('active'))
    await send('checkout.session.completed', { ...checkout, id: 'cs_2', customer: 'cus_2' })
    await send('customer.subscription.updated', sub('active', { id: 'sub_2', customer: 'cus_2' }))
    await send('customer.subscription.deleted', sub('canceled', { id: 'sub_2', customer: 'cus_2' }))
    expect(await profile()).toMatchObject({ subscription_tier: 'pro', subscription_status: 'active' })
    await send('checkout.session.completed', { ...checkout, id: 'cs_3', client_reference_id: OTHER })
    expect(await profile(OTHER)).toMatchObject({ subscription_tier: 'free' })
  })

  it('a test card never opens Pro, except for the one test account', async () => {
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.updated', sub('active', { livemode: false }))
    expect(await profile()).toMatchObject({ subscription_tier: 'free' })
    await db.exec(`update public.subscription_prices set test_user = '${BUYER}'`)
    expect(await profile()).toMatchObject({ subscription_tier: 'pro' })
  })

  it('opens Pro when the price is set up after the payment', async () => {
    await db.exec('truncate public.subscription_prices')
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.updated', sub('active'))
    expect(await profile()).toMatchObject({ subscription_tier: 'free' })
    await db.exec(`insert into public.subscription_prices (price_id) values ('price_pro')`)
    expect(await profile()).toMatchObject({ subscription_tier: 'pro', subscription_status: 'active' })
  })

  it('leaves a plan given by hand alone and never hands out more founder places than there are', async () => {
    await db.exec(`update public.profiles set subscription_tier='pro', subscription_status='active' where id='${OTHER}'`)
    await send('checkout.session.completed', { ...checkout, client_reference_id: OTHER, customer: 'cus_9' })
    await send('customer.subscription.updated', sub('active', { id: 'sub_9', customer: 'cus_9' }))
    await send('customer.subscription.deleted', sub('canceled', { id: 'sub_9', customer: 'cus_9' }))
    expect(await profile(OTHER)).toMatchObject({ subscription_tier: 'pro', stripe_customer_id: null })
    await db.exec(`update public.profiles set subscription_tier='free' where id='${OTHER}'`)
    await send('customer.subscription.updated', sub('active', { id: 'sub_10', customer: 'cus_9' }))
    await send('checkout.session.completed', checkout)
    await send('customer.subscription.updated', sub('active'))
    await send('customer.subscription.updated', sub('active'))
    expect([(await profile(OTHER)).is_founder, (await profile()).is_founder]).toEqual([true, false])
  })
})

it('visitors and learners cannot call the payment functions or read their tables', async () => {
  for (const role of ['anon', 'authenticated']) {
    const { rows } = await db.query<Row>(
      `select p.proname as name from pg_proc p where p.pronamespace = 'public'::regnamespace
         and has_function_privilege('${role}', p.oid, 'execute')
       union all select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace
         and c.relname in ('payment_refunds','payment_disputes','subscription_prices','stripe_customers','stripe_subscriptions','kit_purchases')
         and has_table_privilege('${role}', c.oid, 'select, insert, update, delete')`
    )
    expect(rows).toEqual([])
  }
})
