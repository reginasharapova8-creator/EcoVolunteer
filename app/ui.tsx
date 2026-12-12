import type { ReactNode } from 'react'
export const nav = [
  ['about', 'О нас'],
  ['why', 'Почему это важно'],
  ['initiatives', 'Наши инициативы'],
  ['help', 'Как помочь'],
]
export function Icon({ name }: { name: string }) {
  const icons: Record<string, ReactNode> = {
    arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,
    up: <path d="M5 19 19 5M6 5h13v13" />,
    down: <path d="M12 3v18m-7-7 7 7 7-7" />,
    menu: <path d="M2 8h20M2 16h20" />,
    close: <path d="M4 4l16 16M4 20 20 4" />,
    pause: <path strokeWidth="2.6" d="M8 5v14m8-14v14" />,
    play: <path d="m6 4 13 8-13 8Z" />,
    cursor: <path d="M6 6 21 12l-7 2-2 7ZM3 3l-1-1M1 9h2M9 1v2" />,
    sprout: (
      <path d="M12 22v-7C12 7 16 4 23 3c0 8-5 11-11 12ZM12 18C5 18 2 15 1 9c6 0 11 3 11 9Z" />
    ),
    leaf: <path d="M3 22 15 10M6 19C1 6 14 7 21 2c0 10-1 20-15 17Z" />,
    water: (
      <path d="M12 2C9 7 4 12 5 16a7.2 7.2 0 0 0 14-1c0-4-4-8-7-13ZM8 15q0 3 3 4" />
    ),
    book: <path d="M12 7Q7 4 2 5v14q5-1 10 2 5-3 10-2V5q-5-1-10 2v14" />,
    wing: (
      <path d="M12 12C-6 -9 1 17 7 14c-8 6 3 11 5 0 2 11 13 6 5 0 6 3 13-23-5-2Zm0 0-2-6m2 6 2-6" />
    ),
  }
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}
export function Brand() {
  return (
    <a className="brand" href="/#top" aria-label="REBIRTH — на главную">
      <svg
        viewBox="0 0 44 44"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M21 41C23 29 21 18 38 5M22 30C14 9 31 6 41 2c-1 18-4 25-19 28ZM21 36C7 36 3 30 2 15c12 3 17 8 19 21ZM6 21l14 14" />
      </svg>
      REBIRTH
    </a>
  )
}
export function Join({ outline = false }) {
  return (
    <a className={outline ? 'cta line' : 'cta'} href="/#join">
      Стать волонтёром
      <Icon name={outline ? 'up' : 'arrow'} />
    </a>
  )
}
