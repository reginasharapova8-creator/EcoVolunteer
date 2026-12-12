export const live = process.env.PUBLISHED === 'true'
export const origin = process.env.SITE_URL || ''
export const owner = process.env.COORDINATOR
export const email = process.env.PRIVACY_EMAIL
export const days = process.env.RETENTION_DAYS
if (
  live &&
  (!/^https:\/\/[^/]+$/.test(origin) ||
    new URL(origin).origin !== origin ||
    !owner ||
    !email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/) ||
    !days?.match(/^[1-9]\d{0,2}$/))
)
  throw new Error('Заполните настройки публикации и политики')
