# Trainer kits: test-mode runbook (2026-12-24)

## ELI-5
The shop shelf is built and the lights are off. In test mode only admins can walk in, and the register takes play money.
Kit names, prices, links and files live in the database and private storage, never in this repository, because it is public.

## Order matters
1. **Database first.** Run `supabase/migrations/20261224_kits.sql`, `20261228_store_readiness.sql` and `20261228_dispute_order.sql`. After the app is live, run `20261228_share_reads.sql`.
2. **Webhook next.** Deploy `supabase/functions/stripe-webhook` with JWT verification off, as it is today.
3. **Kits.** Upload the files to the private `kits` bucket and add one row per kit to `public.kits`.
4. **Stripe, Test mode.** One payment link per kit. After payment, redirect to `https://<site>/kits?paid=1`. Put the link URL (`https://buy.stripe.com/test_...`) in `payment_link_url` and its id (`plink_...`, in the dashboard address bar) in `payment_link_id`.
5. **Stripe webhook, Test mode.** Same endpoint as `RUNBOOK_Stripe_Flip_On.md`, with five more events: `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.updated` and `charge.dispute.closed`. Put its signing secret in Supabase as `STRIPE_WEBHOOK_SECRET`.
6. **Vercel.** `KITS_MODE=test`, `ADMIN_USER_IDS` holds your user id. Redeploy.

## Test
1. Signed out, `/kits` is a 404. Signed in as an admin, the kits show and "Shop" is in the menu. Nobody else sees that link in test mode.
2. Buy one with card `4242 4242 4242 4242`. Refresh: download buttons appear and the files open.
3. Refund it in full in Stripe. The buttons go away.

## Before `KITS_MODE=live`
- Safety text approved, then `cleared_for_sale = true` on that kit. Live mode lists nothing else.
- Live payment links, live webhook secret. A test link never shows in live mode, and a live link never shows in test mode.
- `/trust` adds what is stored about a purchase by itself once `KITS_MODE=live` is built. Read that page after the redeploy.
- The license and refund words on `/kits/terms` are approved, then `TERMS_APPROVED = true` in `src/lib/kits.ts`. Until then live mode shows no Buy button.

## Roll back
Before any real sale: remove `KITS_MODE` and redeploy. The shop is a 404 again and nothing else needs undoing.

Once someone has paid: do not remove `KITS_MODE`, because that also closes the downloads people paid for. To stop sales, turn off the payment link in Stripe and set `cleared_for_sale = false` on the kit. Buyers keep their files.
