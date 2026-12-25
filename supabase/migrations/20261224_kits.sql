-- Trainer kits: one-time purchases through the existing Stripe webhook.
-- Kit names, prices, payment links and files are ROWS and private storage
-- objects, never code: this repository is public.

create table if not exists public.kits (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  summary text not null default '',
  price_cents integer not null check (price_cents > 0),
  payment_link_url text,
  payment_link_id text unique,
  -- [{"key": "trainer-kit", "label": "Trainer kit (PDF)", "path": "<object path in the kits bucket>"}]
  files jsonb not null default '[]'::jsonb check (jsonb_typeof(files) = 'array'),
  -- A person has approved the safety text and the sale. Live mode lists nothing else.
  cleared_for_sale boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.kit_purchases (
  checkout_session_id text primary key,
  kit_slug text not null references public.kits(slug),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  payment_intent_id text,
  livemode boolean not null,
  refunded_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists kit_purchases_user_idx on public.kit_purchases (user_id);
create index if not exists kit_purchases_intent_idx on public.kit_purchases (payment_intent_id);

-- Server only. RLS with no policies, and the default client grants removed.
alter table public.kits enable row level security;
alter table public.kit_purchases enable row level security;
revoke all on public.kits, public.kit_purchases from public, anon, authenticated;
grant select, insert, update, delete on public.kits, public.kit_purchases to service_role;

-- Private bucket: files leave it only through short-lived signed links.
insert into storage.buckets (id, name, public)
values ('kits', 'kits', false)
on conflict (id) do update set public = false;

comment on table public.kits is 'Trainer kits for sale; server-only. Live mode lists only cleared_for_sale rows.';
comment on table public.kit_purchases is 'One row per paid kit checkout, written by the Stripe webhook; server-only.';
