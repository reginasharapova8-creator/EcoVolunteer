import { published, origin } from '../lib/site'
export default function robots() {
  return published
    ? {
        rules: { userAgent: '*', allow: '/', disallow: '/api/' },
        sitemap: origin + '/sitemap.xml',
      }
    : { rules: { userAgent: '*', disallow: '/' } }
}
