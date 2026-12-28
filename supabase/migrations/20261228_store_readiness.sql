-- Store readiness. Additive, plus tighter grants and faster row rules.
-- Part 1 runs before the app deploy; 20261228_share_reads.sql runs after it.

-- Card disputes close a kit without touching its refund record.
alter table public.kit_purchases add column if not exists disputed_at timestamptz;

-- Tables the server writes. Visitors and learners never write them directly.
revoke insert, update, delete, truncate on public.cert_shares, public.credentials, public.demo_usage,
  public.founder_slots, public.shares, public.stripe_events, public.tutor_conversations,
  public.tutor_messages, public.usage_daily, public.user_streaks from public, anon, authenticated;
revoke insert, update, delete, truncate on public.progress from public, anon;
revoke truncate on public.progress from authenticated;

-- Foreign keys without an index.
create index if not exists cert_shares_user_idx on public.cert_shares (user_id);
create index if not exists kit_purchases_slug_idx on public.kit_purchases (kit_slug);
create index if not exists shares_user_idx on public.shares (user_id);
create index if not exists tutor_messages_user_idx on public.tutor_messages (user_id);

-- Same rules, checked once per query instead of once per row.
alter policy "Users read own credentials" on public.credentials using ((select auth.uid()) = user_id);
alter policy "Users read own progress" on public.progress using ((select auth.uid()) = user_id);
alter policy "Users insert own progress" on public.progress with check ((select auth.uid()) = user_id);
alter policy "Users update own progress" on public.progress
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "Users delete own progress" on public.progress using ((select auth.uid()) = user_id);
alter policy "Users read own conversations" on public.tutor_conversations using ((select auth.uid()) = user_id);
alter policy "Users read own messages" on public.tutor_messages using ((select auth.uid()) = user_id);
alter policy "Users read own usage" on public.usage_daily using ((select auth.uid()) = user_id);
alter policy "Users read own streak" on public.user_streaks using ((select auth.uid()) = user_id);

-- Lesson progress slugs: short, lower-case words joined by dashes.
alter table public.progress drop constraint if exists progress_item_slug_format;
alter table public.progress add constraint progress_item_slug_format check (item_slug ~ '^[a-z0-9-]{1,120}$');
