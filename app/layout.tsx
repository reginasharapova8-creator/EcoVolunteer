import './style.css'
import Header from './Header'
import { Brand, nav } from './ui'
import { live, published, origin, email } from '../lib/site'
import type { Metadata } from 'next'
export const metadata: Metadata = {
  metadataBase: new URL(origin || 'http://localhost:3000'),
  title: 'REBIRTH — экологическое волонтёрство',
  robots: { index: published, follow: published },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    yandex: process.env.YANDEX_VERIFICATION || undefined,
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <a href="#main" className="skip">
          К содержанию
        </a>
        <div className="mount" id="nav-root">
          <Header />
        </div>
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
