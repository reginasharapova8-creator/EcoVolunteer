import { published, origin } from './site'
import type { Metadata } from 'next'
export function seo(path: string, title: string, description: string) {
  const image = {
    url: '/rebirth.jpg',
    width: 1200,
    height: 630,
    alt: 'REBIRTH — цветущий остров с горным ручьём и бабочками',
  }
  const url = published ? origin + path : undefined
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      siteName: 'REBIRTH',
      locale: 'ru_RU',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  } satisfies Metadata
}
