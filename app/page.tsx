import Sections from './Sections'
import Reveal from './Reveal'
import { live, origin } from '../lib/site'
export const metadata = {
  alternates: live ? { canonical: origin + '/' } : undefined,
}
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
