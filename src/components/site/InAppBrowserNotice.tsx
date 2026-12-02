'use client'

import { useEffect, useState } from 'react'
import { detectInAppBrowser, inAppBrowserMessage, type InAppBrowser } from '@/lib/auth/inAppBrowser'

/**
 * Shown above "Continue with Google" when the page is open inside TikTok,
 * Instagram, Facebook or another app's webview, where Google blocks sign-in.
 * Renders nothing on the server and in normal browsers. Email sign-in below
 * stays fully usable; reading never needs an account.
 */
export default function InAppBrowserNotice() {
  const [browser, setBrowser] = useState<InAppBrowser | null>(null)

  useEffect(() => {
    setBrowser(detectInAppBrowser(navigator.userAgent))
  }, [])

  if (!browser) return null
  return (
    <div
      role="status"
      data-testid="in-app-browser-notice"
      className="mb-fib-21 flex gap-fib-13 rounded-2xl border-2 border-ea-cyan bg-black p-fib-21 text-phi-0 leading-relaxed text-white"
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 shrink-0 text-ea-cyan" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
      </svg>
      <p className="font-semibold">{inAppBrowserMessage(browser)}</p>
    </div>
  )
}
