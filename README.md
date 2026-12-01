# ET AI ACADEMY (The AI Academy) — READ ME
**Status front door · created 2026-07-19 · updated 2026-12-01 (S4 security batch) · main @ c630c59 + docs PR · primary domain https://academy.etaiworld.ai · ET AI, LLC · the free consumer academy — canonical working copy**
> This folder (`C:\dev\etai-academy`) is the **canonical** working copy — `origin = github.com/coache45/etai-academy`. Identity = repo id + remote, never folder name (the repo was formerly `etai-one-health`; GitHub redirects both names). Full operating rules: `CLAUDE.md` in this folder (auto-loads on connect).

## Current state (verified 2026-12-01)
- **main:** `c630c59` (PR #48) + this docs refresh. Vercel deploys `main` → production; branches → previews (SSO-protected).
- **Primary domain:** https://academy.etaiworld.ai (`etai-academy.vercel.app` still serves).
- **Ada (tutor): OFF in production** — `TUTOR_ENABLED=false` (2026-12-01, containment). Do not flip without Ernest's LFG.
- **Vercel Firewall denies `/api/guides*`** — those routes have no auth; they need an admin check before the rule can be lifted.
- **Supabase (S1, 2026-12-01):** content tables are read-only to users; `profiles` lets a user edit only `display_name`, `full_name`, `avatar_url`, `onboarding_completed`.
- **Security headers:** Next 14.2.35 + five security headers + auth-callback open-redirect fix (A5, PR #46); `Content-Security-Policy-Report-Only` added (S4, PR #47) — report-only, review console reports before enforcing.
- **Auth library:** `@supabase/ssr` 0.12.7 (`getAll`/`setAll` cookies) + `@supabase/supabase-js` 2.120.0 (S4, PR #48). Signed-in login/refresh not yet hand-tested after the upgrade.
- **Homepage:** confidential items removed (A4, PR #45).

## History — superseded state stamps
- 2026-07-21 EOD stamp (superseded 2026-12-01): "LAUNCHED + P6 COMPLETE: Ada LIVE on academy.etaiworld.ai (Site URL switched) · /paths (5 journeys) + voice tutor (Pro-dark) + wave-4 content (29 items) · main @ 5b1e208 · remaining: primary-domain flip + Stripe runbook". Ada has since been turned OFF (containment) and the primary domain is academy.etaiworld.ai.
- Earlier canonical-copy note cited `main @ db3851b` (PR #38 — P5 payments plumbing) as the live commit.

## What this is
The **free public learning hub**: 130+ ELI5 Guides (`/guides`), O-Spot podcast page, mini-courses (coming soon), auth flow (`/login`, `/signup`, `/onboarding`). Live: **https://academy.etaiworld.ai** (primary; `etai-academy.vercel.app` also serves). ONE Health is a SEPARATE app (etai-one-health.vercel.app) — the Academy links out to it; never re-introduce dashboard/health routes here.

## ✅ 2026-07-21 (evening) — Ada smoke test ALL GREEN · 2 bugs killed · P5 payments plumbing SHIPPED DARK (PRs #37–#38)
Ernest's full preview smoke test passed every item (demo, Google-on-preview, grounded streams, tone levels, quiz, share, streak, kind refusals). The preview gate caught two real bugs first, both fixed in PR #37: auth redirects pinned to `NEXT_PUBLIC_APP_URL` (now `window.location.origin` + Supabase preview-wildcard allow-list) and **`createServiceClient` was cookie-sighted** — signed-in users' server RPCs ran as `authenticated` and failed 42501 (fix: delegate to the bare admin client; lesson: service clients must be cookie-blind). **P5 (PR #38):** `stripe-webhook` Edge Function DEPLOYED + proven with synthetic signed events (signature/idempotency/founder-cap/lifecycle; fails closed w/o secret); `stripe_events` ledger + `claim_founder_slot()` RPC; /me upgrade card + Pro/Founder badges render only when Stripe env URLs exist — invisible today. **Ernest's flip runbook: `_ops\RUNBOOK_Stripe_Flip_On.md`.**

## ✅ 2026-07-21 (latest) — Middleware FIXED + P4 Immersive Layer LIVE (PRs #34–#36)
**PR #34:** the dead root `middleware.ts` moved to `src/middleware.ts` and audited — session cookie refresh is real now; publicPaths preserve every public surface; `/api/*` + file-extension paths bypass (handlers self-protect). **PR #35:** CSS 3D foundation — pointer-tilt cards + emojis lifting off on /explore, hover-pop on landing grids, Motion scroll reveals; all inert under reduced motion. **PR #36:** the ONE WebGL moment — lazy holographic torus knot (R3F + bloom, pointer parallax) with a GSAP ScrollTrigger scrub; desktop-only, zero mobile cost; premium "Aurora" skin gated by `entitlements.premiumTheme`. Full `next build` verified in cloud pre-push. **P4 is visible to visitors today** (not behind the tutor flag).

## ✅ 2026-07-21 (later) — P3 Magnet Mechanics SHIPPED (PRs #32–#33, preview-gated, prod field-tested)
**PR #32:** reading-level toggle (ELI-5/15/expert), curiosity chips + quiz-me micro-loop, learning streaks (`user_streaks` + `bump_streak` RPC — tutor use + lesson completion; 🔥 on /tutor + /me), atomic race-safe caps (`increment_usage` RPC, fail-closed). **PR #33:** share-as-OG-card (server-verified real Ada answers only → public `/share/[id]` + branded edge OG image + clipboard button) and the anonymous landing demo (`/api/demo`: per-IP 3/day + global 300/day atomic caps, moderation, short answer, signup CTA). All dark behind `TUTOR_ENABLED`. **⚠️ Finding (own LFG): root `middleware.ts` is dead code** (app lives in `src/` so Next never loads it; pages/APIs self-protect — see Cowork memory for the fix plan).

## ✅ 2026-07-21 — Immersive build P1 + P2 SHIPPED (PRs #30–#31, preview-gated, prod field-tested)
**P1 Entitlements (PR #30):** profiles subscription/entitlements columns + `usage_daily` (tamper-proof server-written cap counter) + `founder_slots` (first-1000 cohort) + `getEntitlements()` / `checkAndIncrementUsage()` helpers. Free cap 15/day, Pro $9/mo|$79/yr constants. Free-safe: nothing charges, this is the rate limiter.
**P2 Ada tutor MVP (PR #31) — LIVE BUT DARK:** `/api/tutor` (kill-switch → auth → cap → moderation gate that fails closed → FTS grounding with cited lessons → streamed claude-haiku-4-5) + `/tutor` chat page + Ada mascot + Ask Ada nav on /explore + /me. tutor tables owner-read RLS; advisors clean. Verified on prod: API answers 503 politely, /tutor 307→/login, site unaffected. **To flip on:** Vercel env `ANTHROPIC_API_KEY` (server-only) + `TUTOR_ENABLED=true` on Preview → smoke-test → then Production. Kill-switch = set flag false. Full steps: Cowork memory `project_state.md` + `_ops/KICKOFF_P3_Magnet_Mechanics.md`.

## ✅ Chrome rebrand — MERGED + LIVE 2026-07-20 (PR #16, `main @ d314b60`)
**Shipped:** `bff6e08` (6 files) merged via PR #16; production deploy READY; live `/guides` verified showing ET AI Academy + Guides button. Fixed: /guides + /guides/[slug] headers+footers ("ET AI ONE Health"→"ET AI Academy", Dashboard→Guides), /login + /signup ("ET AI ONE"→"ET AI Academy", coach/health copy→Academy copy, logo `#F5C842`→brand `#C9A84C`), ALL `/dashboard` 404 redirects (login push, OAuth callback default, middleware) → `/guides`. **Onboarding rebrand: MERGED + LIVE 2026-07-20** (PR #17 @ `ca86ff7` → `main @ d57f638`, prod verified). ONE Health onboarding (DOB/gender, health goals, Apple Health/Ring One, 2× `/dashboard` 404s) replaced with 2-step Academy onboarding: name → learning interests from `CATEGORY_CONFIG` → lands on `/guides?category=<first pick>`; writes only `display_name` + `onboarding_completed`. **Brand-gold + generator voice: MERGED + LIVE 2026-07-20** (PR #18 → `main @ 4ed1bad`, prod verified — landing in true brand gold). **Repo-wide "ET AI ONE" residual count: 0 — chrome de-entanglement COMPLETE.** Only F5C842 left: `lib/utils.ts` `getScoreColor` (semantic traffic-light in likely-dead health helper — sweep candidate).

## ⚠️ ROOT CAUSE CONFIRMED 2026-07-20: "Academy turns into ONE Health" = old-URL entry, not a site bug
Ernest's address bar showed **etai-one-health.vercel.app** (this PC's Chrome) — browser-history autocomplete steers "etai…" to the old app URL, which still serves the April ONE Health build and 404s on /guides. etai-academy.vercel.app verified clean same session (no service worker, no caches, fresh loads correct; guide content has 0 "ONE Health" strings). **Fixes:** (immediate, Ernest) Shift+Delete the autocomplete entry + repoint bookmarks → etai-academy.vercel.app; (structural, own LFG — ONE Health repo territory, fresh clone of branch `master`, verify that Vercel project's production-branch setting BEFORE pushing) add redirects on the old app: `/guides/:path*` → etai-academy.vercel.app/guides/:path* (+ /podcast).

## ⚠️ Finding (not yet LFG'd): dead ONE Health link on landing
The landing Ecosystem card links to `et-ai-one-health.vercel.app` → **404 DEPLOYMENT_NOT_FOUND** (no such Vercel project). Canonical ONE Health = `etai-one-health.vercel.app`. One-line href fix in `src/app/page.tsx` — awaiting LFG. (Wix hub verified clean: etaiworld.ai/ai-academy → etai-academy.vercel.app/guides ✓.)

## 🗄️ DB de-entanglement — CUTOVER COMPLETE 2026-07-20 ✅🎉
**Production now SERVES from the Academy's own Supabase (`lippaasbtqsizqzjxtyq`).** Phase 2: lean profiles + provisioning trigger + URL config + Google provider (Ernest's new client secret; 2-secret cap lesson). Phase 3: env repoint (URL + anon via dashboard form-input after CLI stdin + keystroke corruption lessons; service key = Ernest's paste both envs) → preview gate caught a corrupted URL (Invalid supabaseUrl, runtime logs) → fixed → preview PASSED → prod redeployed 41s → **live /guides verified serving from new DB**. Preview branch cleaned. **Remaining Phase 4 (own LFG): rotate/retire old-project Academy keys · regenerate usm-database types from new project · split Consumer Platform banner in ENTERPRISE_PROJECT_MASTER · optional single-secret consolidation on the Google client.**

### Historical: Phases 0+1 (data migration, checksum-verified)
**The Academy has its own Supabase project: `etai-academy` (ref `lippaasbtqsizqzjxtyq`, us-east-1, ACTIVE_HEALTHY, $10/mo).** Schema applied via migration (table/checks/indexes/updated_at trigger/RLS + both policies). Data: **132/132 rows loaded server-to-server** (pg_net pull from old REST; pg_net dropped after). **Integrity: md5 table checksums IDENTICAL on old + new (`d21c6e7c…`).** Security advisors: 0 findings. **Production still points at the OLD shared DB — nothing user-facing changed.** Next phases (each own LFG): Phase 2 auth (email + Google OAuth client for the new project, per vibe-google-auth-setup) → Phase 3 Vercel env repoint + redeploy → Phase 4 cutover verify + banner split.

### Historical: Phase-1 billing blocker (resolved 2026-07-20)
Snapshot in `_ops\migration\`: all **132** guide rows (JSON, SHA256-stamped; live count was 132 not the plan's 30 — stale estimate corrected) + migration-ready `001_create_eli5_guides.sql` (table/indexes/trigger/RLS parity) + `SNAPSHOT_README.md`. Safety gates: zero FKs; zero eli5_guides refs on ONE Health branches. **Blocker:** Supabase `create_project` → PaymentRequiredException, overdue invoices on org ET AI, LLC — Ernest settles (supabase.com → org Billing → Invoices), new project = $10/mo confirmed. Then Phase 1 = create `etai-academy` project (us-east-1) → apply DDL → server-side load → assert 132 → advisors.

### Original finding (2026-07-19, superseded by the fix above)
Verified 2026-07-19 (Ernest's screenshots + external fetch):
- The `/` landing renders correctly as **ET AI Academy** (fetch-verified).
- **`/guides` still shows an "ET AI ONE Health" header with a Dashboard button**, and **`/login` is branded "ET AI ONE"** with Google + email/password auth — legacy components from the repo's shared origin. This is a **component rebrand fix, not a re-route**: replace header brand/nav on the guides layout, rebrand the login page to ET AI Academy, point/remove the Dashboard button, hard-refresh (`Ctrl+Shift+R`) to clear cached impressions.
- Fix path: feature branch off `origin/main` → rebrand components → PR → Vercel preview READY → merge. Plan before code; wait for LFG.

## State (2026-07-19)
- Site LIVE + PUBLIC; guides browsable with categories (General/Sleep/Stress/Nutrition/…/Manufacturing); "Start Learning Free" + account signup live.
- Stripe: not wired (free by design for now). BETA badge + /trust page: planned, LFG-gated.
- Stale copies to NEVER edit (verified sweep in `CLAUDE.md`): OneDrive `Projects\etai-one-health` (CRLF-corrupted), `C:\dev\one-health` (Mar-2026 scaffold, if present), OneDrive `Technical Department\SaaS\*` copies, OneDrive `Projects\et-ai-one-health-app` (broken checkout).

## Passdown
Per the `passdown-protocol` skill: update this stamp + `C:\dev\README.md` facts whenever state changes. Banner: **D1 — THE AI ACADEMY** in `C:\dev\ENTERPRISE_PROJECT_MASTER.md` v2.0 (split from **D2 — ONE Health** on 2026-07-20 after de-entanglement shipped).

## Lessons Learned
- **2026-07-20 — Check what already exists before proposing new infrastructure; answer the narrow ask.** A request to enable email (LFG 4) became a multi-step domain/subdomain/Resend detour before verifying that (a) Google login already covered beta and (b) the domain already sends via MailerLite. Rule: before proposing any new service/integration, confirm the goal isn't already met and audit existing setup (DNS, current providers); answer the stated ask; do not expand scope without an explicit request.
