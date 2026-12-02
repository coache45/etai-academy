/**
 * In-app browser detection (2026-12-02).
 *
 * Google refuses OAuth sign-in inside embedded webviews ("403 disallowed_useragent"),
 * which is where most TikTok bio-link visitors land. We spot those webviews by their
 * user-agent string so /login and /signup can say so before the Google button fails.
 * Pure function: no window access, safe to unit-test and to call on the server.
 */
export type InAppBrowser = {
  /** Display name used in the notice ("You're in TikTok's browser."). */
  app: 'TikTok' | 'Instagram' | 'Facebook' | null
}

const RULES: Array<{ app: NonNullable<InAppBrowser['app']>; test: RegExp }> = [
  // TikTok: "musical_ly" (both platforms), "BytedanceWebview" (Android), "TikTok" (newer builds).
  { app: 'TikTok', test: /musical_ly|BytedanceWebview|TikTok/i },
  // Instagram before Facebook: some Instagram builds also carry FB tokens.
  { app: 'Instagram', test: /Instagram/i },
  { app: 'Facebook', test: /FBAN|FBAV|FB_IAB/ },
]

/** Generic Android System WebView marker, e.g. "Linux; Android 14; Pixel 8; wv)". */
const ANDROID_WEBVIEW = /; wv\)/

export function detectInAppBrowser(userAgent: string | null | undefined): InAppBrowser | null {
  if (!userAgent) return null
  for (const rule of RULES) {
    if (rule.test.test(userAgent)) return { app: rule.app }
  }
  if (ANDROID_WEBVIEW.test(userAgent)) return { app: null }
  return null
}

/** The sentence shown above the Google button. */
export function inAppBrowserMessage(browser: InAppBrowser): string {
  const where = browser.app ? `You're in ${browser.app}'s browser.` : "You're in an app's built-in browser."
  return `${where} Google sign-in won't work here — tap ••• and choose 'Open in browser', or use email below.`
}
