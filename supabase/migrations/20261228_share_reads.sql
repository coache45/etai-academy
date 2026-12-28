-- Run after the app that reads shared pages on the server is live (src/lib/public-shares.ts).
-- A shared certificate or answer opens by its link, through the server.
-- Undo: create the two policies again with `for select using (true)` and grant select to anon, authenticated.
drop policy if exists "Anyone can read certificates" on public.cert_shares;
drop policy if exists "Anyone can read shares" on public.shares;
revoke select on public.cert_shares, public.shares from anon, authenticated;
