// Production entry. Only the interactive regions need listeners or component state.
import { hydrateRoot } from 'react-dom/client'
import Header from './Header'
import Scene from './Scene'
import Reveal from './Reveal'
import Flight from './Flight'
import Volunteer from './Volunteer'

const element = (id: string) => document.getElementById(id)!
hydrateRoot(element('nav-root'), <Header />)
hydrateRoot(
  element('island-root'),
  <>
    <Scene />
    <Reveal />
  </>,
)
hydrateRoot(element('flight-root'), <Flight />)
const form = element('form-root')
hydrateRoot(
  form,
  <Volunteer
    live={form.dataset.live === 'true'}
    demo={form.dataset.demo === 'true'}
  />,
)
