import { live, origin } from '../lib/site'
export default function robots() {
  return live
    ? {
        rules: { userAgent: '*', allow: '/', disallow: '/api/' },
        sitemap: origin + '/sitemap.xml',
      }
    : { rules: { userAgent: '*', disallow: '/' } }
}
