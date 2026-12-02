/**
 * Single source of truth for the Ada tutor kill-switch on the UI side.
 *
 * Server-only: reads the server env var TUTOR_ENABLED (same switch the
 * /api/tutor and /api/demo routes enforce). Default = OFF, so every "Ask Ada"
 * entry point is hidden unless the env var is exactly 'true'.
 *
 * Call it in server components and pass the boolean down as a prop to any
 * client component that needs it. Statically rendered pages (e.g. `/`) read it
 * at build time, so flipping the env var needs a redeploy to show there.
 */
export function isTutorEnabled(): boolean {
  return process.env.TUTOR_ENABLED === 'true'
}
