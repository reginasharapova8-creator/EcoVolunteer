export const origin = process.env.SITE_URL?.trim().replace(/\/$/, '') || ''
export const owner = process.env.COORDINATOR?.trim()
export const email = process.env.PRIVACY_EMAIL?.trim()
export const days = process.env.RETENTION_DAYS?.trim()
export const published =
  process.env.PUBLISHED === 'true' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
if (
  published &&
  (!origin.startsWith('https://') || new URL(origin).origin !== origin)
)
  throw new Error('Set SITE_URL to the public HTTPS origin')
export const live = published && process.env.ACCEPT_APPLICATIONS === 'true'
if (
  live &&
  (!owner ||
    !email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/) ||
    !days?.match(/^[1-9]\d{0,2}$/))
)
  throw new Error(
    'Complete coordinator and privacy settings before taking applications',
  )
export const demo = !live && (published || !!process.env.VERCEL_ENV)
