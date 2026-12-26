import type { Metadata, Viewport } from 'next'
import { Toaster } from 'sonner'
import SiteHeader from '@/components/site/SiteHeader'
import SiteFooter from '@/components/site/SiteFooter'
import VisitCounter from '@/components/site/VisitCounter'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'ET AI Academy — Bringing AI Down to Earth',
  description: 'Free, plain-English lessons on how AI works and how to use it. Explained like you’re five.',
  keywords: ['AI', 'learning', 'ELI5', 'ET AI', 'Academy'],
  authors: [{ name: 'ET AI, LLC' }],
  openGraph: {
    title: 'ET AI Academy',
    description: 'Bringing AI Down to Earth — one lesson at a time.',
    type: 'website',
    siteName: SITE_NAME,
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#000000',
}

/**
 * Every page shares one header and one footer (2026-12-02 redesign, the
 * etaiworld.ai look). Pages render only their own content between them.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-black font-sans text-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ea-cyan focus:px-6 focus:py-3 focus:font-bold focus:text-black"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="main" className="flex-1">
          {children}
        </div>
        <SiteFooter />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#111111',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.14)',
              fontSize: '16px',
            },
          }}
        />
        <VisitCounter />
      </body>
    </html>
  )
}
