import './style.css'
import Header from './Header'
import { Brand, nav } from './ui'
import { live, origin, email } from '../lib/site'
import type { Metadata } from 'next'
const title = 'REBIRTH — экологическое волонтёрство'
const description =
  'Узнай об экологической инициативе REBIRTH и о том, как стать волонтёром и заботиться о природе рядом с домом.'
export const metadata: Metadata = {
  metadataBase: new URL(live ? origin : 'http://localhost:3000'),
  title,
  description,
  robots: { index: live, follow: live },
  openGraph: {
    title,
    description,
    images: ['/green1561.webp'],
    locale: 'ru_RU',
    type: 'website',
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <a href="#main" className="skip">
          К содержанию
        </a>
        <Header />
        {children}
        <footer>
          <div className="wrap">
            <div>
              <Brand />
              <p>Там, где была пустота, рождается жизнь.</p>
            </div>
            <div className="links">
              {nav.map(([key, s]) => (
                <a key={key} href={'/#' + key}>
                  {s}
                </a>
              ))}
              <a href="/#join">Стать волонтёром</a>
            </div>
            <div className="legal">
              <span>© REBIRTH {new Date().getFullYear()}</span>
              {live && <a href={'mailto:' + email}>{email}</a>}
              <a href="/privacy">Политика конфиденциальности</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
