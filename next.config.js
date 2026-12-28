/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // microphone=(self): the voice tutor uses the Web Speech API (SpeechRecognition).
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

// S4 (2026-12-01): Content-Security-Policy in REPORT-ONLY mode. Browsers log
// violations to the console but block nothing, so this cannot break the site.
// Built from what the app actually loads (audited at main @ 7833db5):
// - Supabase REST/auth + realtime (https + wss) for the project host
// - next/font/google is self-hosted at build time -> font-src 'self'
// - MailerLite universal.js + its forms (podcast EmailCapture)
// - vercel.live = Vercel preview toolbar (previews only)
// - 'unsafe-inline' on script/style: Next 14 inlines runtime scripts without nonces
// - img-src https: covers Supabase storage + OAuth provider avatars
// Next step (later batch): review console reports, then promote to enforcing.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
  } catch {
    return 'lippaasbtqsizqzjxtyq.supabase.co'
  }
})()

const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://assets.mailerlite.com https://vercel.live",
  "style-src 'self' 'unsafe-inline' https://assets.mailerlite.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://${supabaseHost} wss://${supabaseHost} https://*.mailerlite.com https://vercel.live`,
  "frame-src 'self' https://*.mailerlite.com https://vercel.live",
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "form-action 'self' https://*.mailerlite.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ')

securityHeaders.push({ key: 'Content-Security-Policy-Report-Only', value: cspReportOnly })

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverComponentsExternalPackages: [],
  },
  // Pictures are served as they are. The one next/image on the site is a small banner.
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

module.exports = nextConfig