# The AI Academy — Claude Code Project Instructions

## Project
- **Name**: The AI Academy (ET AI, LLC)
- **Stack**: Next.js 14, TypeScript, Tailwind CSS, Supabase
- **Repo**: github.com/coache45/etai-academy
- **Source dir**: `src/` (all app code lives under `src/`, path alias `@/*` → `./src/*`)
- **Production**: https://academy.etaiworld.ai (primary; also etai-academy.vercel.app) — main branch
- **Brand**: Navy #1B2A4A, Gold #C9A84C — "Bringing AI Down to Earth"

## Canonical location (verified 2026-06-07 · stamp synced 2026-12-01)
- **Canonical working copy**: `C:\dev\etai-academy` — origin `github.com/coache45/etai-academy`, `main` @ `c630c59` (PR #48) + docs refresh. `core.autocrlf=false` is set here to stop the Windows/OneDrive CRLF churn that plagues the other copies.
- **Live state 2026-12-01:** Ada tutor OFF in prod (`TUTOR_ENABLED=false`, containment) · Vercel Firewall denies `/api/guides*` (no-auth routes; needs an admin check before lifting) · Supabase S1: content tables read-only to users, `profiles` user-editable only on `display_name`/`full_name`/`avatar_url`/`onboarding_completed` · Next 14.2.35 + security headers (A5, PR #46) · CSP report-only (S4, PR #47) · `@supabase/ssr` 0.12.7 getAll/setAll (S4, PR #48) · homepage confidential items removed (A4, PR #45).
- **History:** the 2026-07-21 stamp read `main @ db3851b` (#22–#38, P5 payments plumbing dark, Ada smoke-tested green, prod flip = `TUTOR_ENABLED`). Superseded 2026-12-01 — Ada is now OFF in prod by decision.
- **Canonical remote**: `github.com/coache45/etai-academy` (repo id 1177761765 — formerly `etai-one-health`; GitHub auto-redirects, so a clone's remote URL may read either name). Identity = repo id + commits, never the folder name.
- **Stale copies — do NOT edit, do NOT treat as canonical** (full sweep: `Project 2 — The AI Academy/ETAI-Academy-Sweep-Report.md`):
  - `…\OneDrive\…\Projects\etai-one-health` — same repo, stuck on branch `chore/academy-cleanup`, OneDrive CRLF-corrupted. The Cowork folder "Project 2 — The AI Academy" is an empty subfolder inside it.
  - `C:\dev\one-health` — 2026-03 scaffold (`5f7461e`), pre-canonical; its one trivial config stash is saved as `one-health-stash@0.patch`.
  - `…\OneDrive\…\Technical Department\SaaS\ONE Health` and `…\SaaS\etai-one-health` — OneDrive-dehydrated, old already-merged feature branches.
  - `…\OneDrive\…\Projects\et-ai-one-health-app` — broken checkout (branch `chore/b`, no commits).

## Content principle
- **ELI-5**: explain like I'm five — every guide and every user-visible label must pass it. (The "Grandmother Test" name is retired; ELI-5 is the principle.)

## What this app is
The AI Academy is the public learning + content hub:
- `/` — marketing / platform hub landing
- `/guides`, `/guides/[slug]` — ELI5 Guides (public, no auth)
- `/podcast` — the O-Spot podcast page
- `/login`, `/signup`, `/onboarding` — auth flow

**ONE Health is a SEPARATE application** living at etai-one-health.vercel.app (repo `etai-one-health`). The Academy links out to it; the dashboard/app surface is NOT part of this repo. Do not re-introduce `(dashboard)`, couples, or health/coach/studio routes here.

## Branch Protocol
- **main** = production. NEVER force push.
- Feature branches merge into main via PR only.
- Always create branches from `origin/main` (not from other feature branches).
- Git identity: commit with `git config user.email "coache45@gmail.com"`.

## Pre-Merge Verification Protocol (MANDATORY)

After EVERY push to a feature branch, execute this sequence BEFORE telling Ernest to create a PR or merge:

### 1. Verify commits exist on remote
```bash
git log origin/<branch> --oneline -3
git diff --stat HEAD~1
```
If `git diff --stat HEAD~1` shows 0 files, the code was never committed. Rebuild.

### 2. Check Vercel build status
Use the Vercel MCP tools to confirm the preview deployment state is `READY`, not `ERROR`.
If `ERROR`, pull the build logs and fix before proceeding.

### 3. Ghost Commit Rule
After any multi-step build session, always verify work exists:
```bash
git status && git log --oneline -5 && git diff --stat HEAD~1
```
Run this BEFORE reporting completion to Ernest.

### 4. If "nothing to compare" or build failure is reported
FIRST action: `git log --all --oneline -20` to find where the code actually is.
Do NOT blame external systems. Diagnose and fix.

### 5. Never say "ready to merge" until
- Vercel preview build is confirmed `READY`
- `git diff --stat` shows actual file changes
- Commits are confirmed on the remote branch

## Route Conventions
- `src/app/page.tsx` — marketing hub landing
- `src/app/guides/` — public ELI5 guides (added to middleware publicPaths)
- `src/app/podcast/` — O-Spot podcast page
- `src/app/(auth)/` — login / signup / onboarding (route group, no URL segment)
- `src/app/auth/callback` — Supabase auth callback
- `src/app/explore/` + `/explore/[slug]` — content_items surfaces (pillars)
- `src/app/me/` — Ladder + badges (signed-in)
- `src/app/tutor/` — Ada chat page (signed-in); `src/app/api/tutor/` — moderation-gated tutor API behind TUTOR_ENABLED
- `src/app/share/[id]` — public share cards (+ edge OG image); `src/app/api/share/` — server-verified share creation
- `src/app/api/demo/` — anonymous landing demo (atomic IP + global caps, moderation, same kill-switch)
- `src/app/api/guides/` — guide CRUD + generation
- `src/app/api/_archived/` — archived enterprise routes (kept, not wired)

## Key Files
- `src/middleware.ts` — ACTIVE (fixed 2026-07-21, PR #34): session refresh + page auth redirects; publicPaths audited; `/api/*` + file-extension paths bypass via matcher (handlers self-protect). The old root middleware.ts is deleted — never recreate it there.
- `src/components/fx/` — immersive layer (TiltCard/Reveal/ImmersiveHero/HoloCanvas). Guardrails baked in: reduced-motion + coarse-pointer inert, WebGL desktop-only + lazy, content stays semantic. Deps pinned to React-18 line (fiber@8/drei@9) — do not bump to fiber@9/drei@10 without a React upgrade plan.
- `next.config.js` — has `ignoreBuildErrors: true` and `ignoreDuringBuilds: true`
- `src/lib/supabase/` — Supabase clients (client / server / admin). **createServiceClient MUST stay cookie-blind** (delegates to admin.ts; lesson 2026-07-21: cookie-sighted service clients run as the signed-in user and 42501 on server-only RPCs)
- `src/lib/guides/` — guide queries
- `src/lib/podcast/` — podcast config + RSS feed parsing
- `src/lib/entitlements.ts` + `src/lib/usage.ts` — capability gates + tamper-proof daily caps (gate features here, never raw tier strings)
- `src/lib/tutor/` — Ada system prompt + input moderation gate (fails closed; never remove)
