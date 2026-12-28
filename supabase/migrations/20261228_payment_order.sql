-- Payments that come out right in any order.
-- Stripe can send messages late, twice, or two at once. Each function below takes a
-- lock, keeps the newest fact, then works out access from the facts it holds.
-- The webhook calls them; nobody else can.

-- What happened to a payment, kept even when it arrives before the purchase itself.
create table if not exists public.payment_refunds (
  payment_intent_id text primary key,
  refunded_at timestamptz not null
);
create table if not exists public.payment_disputes (
  id text primary key,
  payment_intent_id text not null,
  status text not null,
  sent_at timestamptz not null
);
create index if not exists payment_disputes_intent_idx on public.payment_disputes (payment_intent_id);

-- The prices that open Pro. The Stripe account can sell other subscriptions too.
-- Stripe's test cards are public, so a test price opens Pro for test_user only.
create table if not exists public.subscription_prices (
  price_id text primary key,
  note text not null default '',
  test_user uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- One person can have several Stripe customers: a payment link makes a new one each time.
create table if not exists public.stripe_customers (
  customer_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  linked_at timestamptz not null default now()
);
create index if not exists stripe_customers_user_idx on public.stripe_customers (user_id);

create table if not exists public.stripe_subscriptions (
  id text primary key,
  customer_id text not null,
  price_id text,
  status text not null,
  current_period_end timestamptz,
  livemode boolean not null,
  sent_at timestamptz not null
);
create index if not exists stripe_subscriptions_customer_idx on public.stripe_subscriptions (customer_id);

alter table public.payment_refunds enable row level security;
alter table public.payment_disputes enable row level security;
alter table public.subscription_prices enable row level security;
alter table public.stripe_customers enable row level security;
alter table public.stripe_subscriptions enable row level security;
revoke all on public.payment_refunds, public.payment_disputes, public.subscription_prices, public.stripe_customers,
  public.stripe_subscriptions from public, anon, authenticated;
grant select, insert, update, delete on public.payment_refunds, public.payment_disputes, public.subscription_prices,
  public.stripe_customers, public.stripe_subscriptions to service_role;

-- The account a payment belongs to: the id our own button sent, otherwise the account
-- that has confirmed the email address used at checkout.
create or replace function public.find_buyer(p_ref text, p_email text)
returns uuid language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select u.id from auth.users u
      where u.id = case when p_ref ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then p_ref::uuid end),
    (select u.id from auth.users u
      where u.email = lower(p_email) and u.email_confirmed_at is not null
      limit 1));
$$;

-- Kits -----------------------------------------------------------------------

create or replace function public.sync_kit_purchase(p_intent text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.kit_purchases k
     set refunded_at = coalesce(k.refunded_at,
           (select r.refunded_at from public.payment_refunds r where r.payment_intent_id = p_intent)),
         -- Closed while any dispute on this payment is open or lost.
         disputed_at = (select min(d.sent_at) from public.payment_disputes d
                         where d.payment_intent_id = p_intent and d.status <> 'won')
   where k.payment_intent_id = p_intent;
  return found;
end $$;

create or replace function public.record_kit_purchase(
  p_session text, p_link text, p_ref text, p_email text, p_intent text, p_livemode boolean
) returns text language plpgsql security definer set search_path = '' as $$
declare
  v_kit text;
  v_user uuid;
begin
  select slug into v_kit from public.kits where payment_link_id = p_link;
  if v_kit is null then return 'not_a_kit'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(coalesce(p_intent, p_session), 0));
  v_user := public.find_buyer(p_ref, p_email);
  insert into public.kit_purchases as k (checkout_session_id, kit_slug, user_id, email, payment_intent_id, livemode)
  values (p_session, v_kit, v_user, p_email, p_intent, p_livemode)
  -- Sending the message again after the buyer makes an account gives them the kit.
  on conflict (checkout_session_id) do update set user_id = coalesce(k.user_id, excluded.user_id)
  returning k.user_id into v_user;
  perform public.sync_kit_purchase(p_intent);
  return case when v_user is null then 'no_buyer' else 'ok' end;
end $$;

-- Both return false when no kit was bought with this payment (yet).
create or replace function public.record_refund(p_intent text, p_sent_at timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_intent, 0));
  insert into public.payment_refunds values (p_intent, p_sent_at) on conflict (payment_intent_id) do nothing;
  return public.sync_kit_purchase(p_intent);
end $$;

-- The newest message wins. Stripe counts in whole seconds, so in a tie the final result wins.
create or replace function public.record_dispute(p_id text, p_intent text, p_status text, p_sent_at timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_intent, 0));
  insert into public.payment_disputes as d (id, payment_intent_id, status, sent_at)
  values (p_id, p_intent, p_status, p_sent_at)
  on conflict (id) do update set status = excluded.status, sent_at = excluded.sent_at
    where excluded.sent_at > d.sent_at
       or (excluded.sent_at = d.sent_at
           and (excluded.status in ('won', 'lost') or d.status not in ('won', 'lost')));
  return public.sync_kit_purchase(p_intent);
end $$;

-- Subscriptions --------------------------------------------------------------

-- Best first. A canceled subscription never comes back to life in Stripe.
create or replace function public.subscription_rank(p_status text)
returns integer language sql immutable set search_path = '' as $$
  select case p_status
    when 'canceled' then 5 when 'incomplete_expired' then 5
    when 'active' then 4 when 'trialing' then 3
    when 'past_due' then 2 when 'unpaid' then 1 else 0 end;
$$;

-- Sets a person's plan from every subscription they hold.
create or replace function public.refresh_plan(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles%rowtype;
  v_sub public.stripe_subscriptions%rowtype;
  v_status text;
begin
  select * into v_profile from public.profiles where id = p_user for update;
  if not found then raise exception 'no profile for %', p_user; end if;
  -- A plan given by hand has no Stripe customer, and no payment message may change it.
  if v_profile.subscription_tier <> 'free' and v_profile.stripe_customer_id is null then return; end if;

  select s.* into v_sub
    from public.stripe_subscriptions s
    join public.stripe_customers c on c.customer_id = s.customer_id
    join public.subscription_prices p on p.price_id = s.price_id
   where c.user_id = p_user and (s.livemode or p.test_user = p_user)
   order by case when s.status in ('canceled', 'incomplete_expired') then -1
                 else public.subscription_rank(s.status) end desc,
            s.current_period_end desc nulls last
   limit 1;
  if not found then
    update public.profiles set subscription_tier = 'free', subscription_status = 'inactive' where id = p_user;
    return;
  end if;

  v_status := case
    when v_sub.status in ('active', 'trialing') then 'active'
    when v_sub.status = 'past_due' then 'past_due'
    when v_sub.status in ('canceled', 'unpaid', 'incomplete_expired') then 'canceled'
    else 'inactive' end;

  update public.profiles
     set subscription_status = v_status,
         -- A late card keeps the plan's name but not its perks, so the person can still fix it.
         subscription_tier = case when v_status in ('active', 'past_due') then 'pro' else 'free' end,
         current_period_end = v_sub.current_period_end,
         stripe_customer_id = v_sub.customer_id,
         is_founder = case
           when v_profile.is_founder then true
           when v_status = 'active' then public.claim_founder_slot()
           else false end
   where id = p_user;
end $$;

create or replace function public.link_stripe_customer(p_customer text, p_ref text, p_email text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_buyer uuid := public.find_buyer(p_ref, p_email);
  v_owner uuid;
begin
  if v_buyer is null then return false; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_customer, 0));
  -- The first account keeps the customer, so nobody can take over another person's.
  insert into public.stripe_customers (customer_id, user_id) values (p_customer, v_buyer)
  on conflict (customer_id) do nothing;
  select user_id into v_owner from public.stripe_customers where customer_id = p_customer;
  perform public.refresh_plan(v_owner);
  return v_owner = v_buyer;
end $$;

create or replace function public.record_subscription(
  p_id text, p_customer text, p_price text, p_status text,
  p_period_end timestamptz, p_livemode boolean, p_sent_at timestamptz
) returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_customer, 0));
  insert into public.stripe_subscriptions as s
    (id, customer_id, price_id, status, current_period_end, livemode, sent_at)
  values (p_id, p_customer, p_price, p_status, p_period_end, p_livemode, p_sent_at)
  on conflict (id) do update
    set price_id = excluded.price_id, status = excluded.status,
        current_period_end = excluded.current_period_end, sent_at = excluded.sent_at
    where s.status not in ('canceled', 'incomplete_expired')
      and (excluded.status in ('canceled', 'incomplete_expired')
        or excluded.sent_at > s.sent_at
        or (excluded.sent_at = s.sent_at
            and public.subscription_rank(excluded.status) >= public.subscription_rank(s.status)));

  select user_id into v_user from public.stripe_customers where customer_id = p_customer;
  if v_user is not null then perform public.refresh_plan(v_user); end if;
  return case
    when not exists (select 1 from public.subscription_prices where price_id = p_price) then 'unknown_price'
    when v_user is null then 'no_buyer'
    else 'ok' end;
end $$;

-- A price added after someone already paid for it opens their plan straight away.
create or replace function public.refresh_plans_for_price()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.refresh_plan(u.user_id)
     from (select distinct c.user_id from public.stripe_customers c
             join public.stripe_subscriptions s on s.customer_id = c.customer_id
            where s.price_id = new.price_id) u;
  return new;
end $$;
create or replace trigger subscription_prices_refresh
  after insert or update on public.subscription_prices
  for each row execute function public.refresh_plans_for_price();

-- Server only.
do $$
declare f regprocedure;
begin
  foreach f in array array[
    'public.find_buyer(text, text)',
    'public.sync_kit_purchase(text)',
    'public.record_kit_purchase(text, text, text, text, text, boolean)',
    'public.record_refund(text, timestamptz)',
    'public.record_dispute(text, text, text, timestamptz)',
    'public.subscription_rank(text)',
    'public.refresh_plan(uuid)',
    'public.refresh_plans_for_price()',
    'public.link_stripe_customer(text, text, text)',
    'public.record_subscription(text, text, text, text, timestamptz, boolean, timestamptz)'
  ]::regprocedure[] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
