import { preload } from 'react-dom'
import Sections from './Sections'
import Reveal from './Reveal'
import { seo } from '../lib/seo'
export const metadata = seo(
  '/',
  'REBIRTH — экологическое волонтёрство в Таджикистане',
  'Как стать эковолонтёром в Таджикистане? Узнай о планах REBIRTH по посадке местных растений, уборке территорий и защите опылителей. Подай заявку на участие.',
)
import { Join } from './ui'
import Scene from './Scene'
export default function Home() {
  // Fetch the three Cyrillic faces used above the fold before CSS discovery.
  for (const face of [
    'cormorant-garamond-cyrillic-wght-normal',
    'cormorant-garamond-cyrillic-wght-italic',
    'manrope-cyrillic-wght-normal',
  ]) {
    preload('/' + face + '.woff2', {
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    })
  }
  return (
    <main id="main">
      <section id="top" className="hero">
        <div className="sky" aria-hidden="true" />
        <div className="wrap stage">
          <div className="intro">
            <div className="label">Экологическая инициатива</div>
            <h1>
              Природа <br />
              оживает
              <br />
              <em>с твоего участия</em>
            </h1>
            <p>
              Там, где была пустота, рождается жизнь.
              <br />
              Присоединяйся к волонтёрам REBIRTH.
            </p>
            <Join />
          </div>
          <div className="mount" id="island-root">
            <Scene />
          </div>
        </div>
      </section>
      <Sections />
      <Reveal />
    </main>
  )
}
