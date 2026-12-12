import { useLayoutEffect, useRef } from 'react'
import styles from './Celebration.module.css'

// Golden-angle spacing keeps the burst even without making concentric rows.
const pieces = Array.from({ length: 86 }, (_, i) => {
  const angle = (i * 137.508 * Math.PI) / 180
  const reach = 0.51 + (0.49 * ((i * 37) % 83)) / 82
  const leaf = i % 3 === 0
  const scale = leaf ? 0.48 + (i % 7) * 0.12 : 0.45 + (i % 11) * 0.075
  const x = Math.cos(angle) * reach * 239
  const y = Math.sin(angle) * reach * (Math.sin(angle) > 0 ? 100 : 151) - 26
  return {
    x,
    y,
    scale,
    leaf,
    delay: 80 + ((i * 53) % 205),
    duration: 1540 + ((i * 137) % 1110),
    turn: (i % 2 ? -1 : 1) * (95 + ((i * 23) % 235)),
    tint: i % 5 < 2 ? '#86d9b3' : i % 5 === 2 ? '#fff9db' : '#efc282',
  }
})
export default function Celebration({ demo }: { demo: boolean }) {
  const center = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = center.current
    if (!element) return
    const { top, bottom } = element.getBoundingClientRect()
    if (top < 90 || bottom > window.innerHeight - 16) {
      element.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  }, [])
  return (
    <div className={styles.confirmation} ref={center}>
      <div className={styles.emblem} aria-hidden="true">
        <svg className={styles.burst} viewBox="-270 -185 540 370" fill="none">
          {pieces.map(
            ({ x, y, scale, delay, duration, turn, tint, leaf }, i) => (
              <g
                key={i}
                style={
                  {
                    '--x': x + 'px',
                    '--y': y + 'px',
                    '--dx': x * 0.81 + 'px',
                    '--dy': y * 0.88 - 16 + 'px',
                    '--fall': y + 56 + 'px',
                    '--turn': turn + 'deg',
                    animationDelay: delay + 'ms',
                    animationDuration: duration + 'ms',
                  } as React.CSSProperties
                }
                className={styles.piece}
              >
                <g transform={'scale(' + scale + ')'} fill={tint}>
                  {leaf ? (
                    <>
                      <path d="M0 10Q-9 1 0-10Q8-2 0 10" />
                      <path
                        fill="#142d27"
                        opacity=".46"
                        d="M0 10Q8-2 0-10Q-2 2 0 10"
                      />
                    </>
                  ) : i % 4 === 1 ? (
                    <path d="M0-6Q.7-.7 4 0Q.7.7 0 6Q-.7.7-4 0Q-.7-.7 0-6" />
                  ) : (
                    <circle r="1.45" />
                  )}
                </g>
              </g>
            ),
          )}
        </svg>
        <svg
          viewBox="-80 -80 160 160"
          className={styles.seal}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#94dbba" />
              <stop offset=".47" stopColor="#fff0ca" />
              <stop offset="1" stopColor="#c48c51" />
            </linearGradient>
          </defs>
          <circle className={styles.ripple} r="52" stroke="#d2eed1" />
          <circle
            className={styles.ring}
            pathLength="1"
            r="51"
            stroke="url(#gilt)"
            strokeWidth="1.4"
            transform="rotate(-90)"
          />
          <g className={styles.filigree} stroke="#e2c597" strokeWidth=".85">
            <path
              opacity=".65"
              d="M-60 0A60 60 0 0 1-9-59 M9-59A60 60 0 0 1 60 0 M-56 22A60 60 0 0 0-11 59M56 22A60 60 0 0 1 11 59"
            />
            <path
              fill="#ffe3b4"
              d="M0-69Q1-61 6-60Q1-59 0-51Q-1-59-6-60Q-1-61 0-69Z"
            />
            <path fill="#e5c28e" d="M0 56 3 60 0 64-3 60Z" />
            {[1, -1].map((side) => (
              <g key={side} transform={'scale(' + side + ' 1)'}>
                <path
                  d="M51 32Q67 16 65-6M58 23Q77 18 75 4Q63 8 58 23ZM64 9Q55 2 60-11Q66-5 64 9ZM65-4Q74-9 67-24Q62-14 65-4Z"
                  fill="#10322b"
                  stroke="#aed7bb"
                />
              </g>
            ))}
          </g>
          <path
            className={styles.tick}
            pathLength="1"
            d="M-22 0 -6 16Q8-5 25-19"
            stroke="url(#gilt)"
            strokeWidth="4"
          />
        </svg>
      </div>
      <span className={styles.title}>
        {demo ? 'Пример отправлен.' : 'Заявка отправлена.'}
      </span>{' '}
      <span className={styles.copy}>
        {demo
          ? 'Это проверка связи. Заявка на участие не создавалась.'
          : 'Координатор свяжется с вами выбранным способом.'}
      </span>
    </div>
  )
}
