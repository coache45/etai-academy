import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

// Private or machine-only addresses. This is a request to crawlers, not a lock:
// the pages themselves still check who is signed in.
const disallow = ['/api/', '/auth/', '/me', '/tutor']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // ChatGPT search, named so a later change to '*' does not drop it by accident.
      { userAgent: 'OAI-SearchBot', allow: '/', disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
