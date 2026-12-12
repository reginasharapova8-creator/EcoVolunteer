import { live, origin } from '../lib/site'
export default function sitemap() {
  return live ? [{ url: origin + '/' }, { url: origin + '/privacy' }] : []
}
