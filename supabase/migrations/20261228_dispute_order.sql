-- When the last dispute message for a purchase was sent, so a late one cannot undo a newer one.
alter table public.kit_purchases add column if not exists dispute_event_at timestamptz;
