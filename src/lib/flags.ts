/**
 * Feature flags for public surfaces that are parked but kept in the codebase.
 *
 * Ernest, 2026-12-02: hide Explore and The O-Spot from the Academy until they
 * are ready. Default = OFF. Turn one back on by setting the env var to exactly
 * 'true' (server env, read at request/build time; static pages need a redeploy).
 *
 * When a flag is off:
 * - the route calls notFound() (404), and
 * - no page, header, tab or path step links to it.
 */
export function isPodcastEnabled(): boolean {
  return process.env.PODCAST_ENABLED === 'true'
}

export function isExploreEnabled(): boolean {
  return process.env.EXPLORE_ENABLED === 'true'
}
