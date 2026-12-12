import Sections from './Sections'
import Reveal from './Reveal'
import { seo } from '../lib/seo'
export const metadata = seo(
  '/',
  'REBIRTH — экологическое волонтёрство',
  'Узнай, как стать эковолонтёром и помочь природе рядом с домом. REBIRTH планирует посадки местных растений, уборки территорий и защиту биоразнообразия.',
)
import { Join } from './ui'
import Scene from './Scene'
export default function Home() {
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
          <Scene />
        </div>
      </section>
      <Sections />
      <Reveal />
    </main>
  )
}
