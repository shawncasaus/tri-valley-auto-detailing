/**
 * robots.txt: allow all pages, keep crawlers out of the API.
 */
import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: 'https://www.trivalleyautodetailing.com/sitemap.xml',
  }
}
