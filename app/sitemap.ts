import { published, origin } from '../lib/site'
export default function sitemap() {
  return published ? [{ url: origin + '/' }, { url: origin + '/privacy' }] : []
}
