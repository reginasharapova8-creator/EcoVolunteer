'use client'
import { useEffect, useRef, useState } from 'react'

// Each butterfly has a thorax, antennae and four independently hinged wing surfaces.
const flock = [
  [0.8, 16, 47, '#91d7ff', '#2969ad'],
  [2.3, 23, 38, '#ffda92', '#b46523'],
  [4.1, 19, 57, '#b5e8ff', '#4178bf'],
  [5.3, 26, 32, '#fff5d6', '#b99865'],
  [6.8, 18, 43, '#90c9ff', '#3b55a0'],
  [8.8, 29, 29, '#c4efff', '#5691b6'],
] as const
function Wings({ index }: { index: number }) {
  const id = 'hue' + index,
    [, , size, light, deep] = flock[index]
  return (
    <div className="insect" style={{ width: size }}>
      <svg width="0" height="0" className="defs">
        <defs>
          <radialGradient id={id} cx=".24" cy=".58" r=".79">
            <stop stopColor="#101b32" />
            <stop offset=".32" stopColor={deep} />
            <stop offset=".73" stopColor={light} />
            <stop offset="1" stopColor={deep} />
          </radialGradient>
        </defs>
      </svg>
      <i className="body" />
      <i className="antenna" />
      <i className="antenna other" />
      {[1, -1].map((side) => (
        <div className={'pair ' + (side === 1 ? 'right' : 'left')} key={side}>
          <svg viewBox="0 0 60 100" className="hind">
            <path
              d="M3 46Q45 26 51 58Q53 70 47 73T37 81Q32 87 26 84Q21 86 18 81Q12 81 11 74Z"
              fill={'url(#' + id + ')'}
              stroke="#10131f"
              strokeWidth="4"
            />
            <path
              d="M4 46Q11 65 20 80M4 46Q16 67 30 82M4 46Q25 67 40 77M4 46Q36 63 48 69"
              fill="none"
              stroke="#142139"
              strokeWidth="1.3"
            />
            {[17, 25, 34, 42, 47].map((x, i) => (
              <circle
                key={x}
                cx={x}
                cy={[76, 80, 79, 74, 68][i]}
                r="1.65"
                fill="#fff5da"
              />
            ))}
          </svg>
          <svg viewBox="0 0 60 100" className="fore">
            <path
              d="M2 45Q14 18 53 4Q63 4 55 27Q49 48 40 51Q16 60 2 50Z"
              fill={'url(#' + id + ')'}
              stroke="#080f20"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M3 48Q15 27 36 25L53 10M3 48Q23 32 52 30M4 48Q19 39 47 42M4 49L39 52M16 32L36 25L34 32L26 40L25 50"
              stroke="#172b4a"
              opacity=".76"
              strokeWidth="1.25"
              fill="none"
            />
            <path d="M34 14L54 5Q60 5 52 34L45 25Z" fill="#101425" />
            <g fill="#f7f2df">
              <ellipse
                cx="46"
                cy="17"
                rx="4"
                ry="2"
                transform="rotate(-33 46 17)"
              />
              <circle cx="53" cy="12" r="1.6" />
              <circle cx="51" cy="23" r="1.9" />
              <circle cx="50" cy="30" r="1.4" />
              <circle cx="47" cy="38" r="1.3" />
            </g>
          </svg>
        </div>
      ))}
    </div>
  )
}
export default function Flight() {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const chapters = ref.current!.closest('.chapters')!
    const approaching = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        approaching.disconnect()
        setMounted(true)
      },
      { rootMargin: '0px 0px -1px' },
    )
    approaching.observe(chapters)
    return () => approaching.disconnect()
  }, [])
  useEffect(() => {
    if (!mounted) return
    const layer = ref.current!,
      insects = Array.from(layer.children) as HTMLElement[]
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      clock = 0,
      last = 0,
      visible = false
    const { sin, cos, PI } = Math
    function draw(now: number) {
      frame = 0
      clock += Math.min(50, now - last) * 0.001
      last = now
      const w = innerWidth,
        h = innerHeight,
        sy = scrollY / h
      insects.forEach((node, i) => {
        if (w < 700 && i > 2) return
        const [seed, period] = flock[i]
        const t = (clock * 2 * PI) / period + seed
        // Swooping, asymmetric loops with depth changes and a small response to scrolling.
        const a = t + sin(t * 3 + seed) * 0.092 + sy * (i === 0 ? 0.94 : 0.29)
        const b =
          t * (i % 2 ? 1.45 : 0.84) + seed * 0.6 + sy * (i === 0 ? 1.46 : 0.56)
        const x = 0.5 + (0.39 + 0.045 * sin(seed)) * sin(a) + 0.034 * cos(3 * t)
        const y =
          0.5 + 0.36 * cos(b) + 0.056 * sin(t * 4 + seed) + 0.008 * sin(t * 16)
        const yaw = Math.atan2(
          w * (0.42 * cos(a) - 0.102 * sin(3 * t)),
          h * (0.38 * sin(b) - 0.2 * cos(t * 4 + seed)),
        )
        const z = 80 * sin(t * 2 + seed) + 30 * cos(b)
        const bank = sin(a * 2) * 0.41
        // Soften silhouettes on the central reading column.
        const edge = Math.min(
          1,
          Math.abs(x - 0.5) * 3.4 + Math.abs(y - 0.5) * 1.35,
        )
        node.style.opacity = String(0.33 + 0.67 * edge * edge)
        node.style.transform =
          'translate3d(' +
          x * w +
          'px,' +
          y * h +
          'px,' +
          z +
          'px) translate(-50%,-50%) rotateZ(' +
          yaw +
          'rad) rotateX(' +
          (0.38 + 0.26 * cos(b)) +
          'rad) rotateY(' +
          bank +
          'rad)'
        const phase = clock * (16 + i * 0.72) + 1.5 * sin(t * 5) + seed
        const glide = 0.75 + 0.24 * sin(t * 4)
        node.style.setProperty('--front', -28 - 43 * glide * sin(phase) + 'deg')
        node.style.setProperty(
          '--rear',
          -20 - 37 * glide * sin(phase - 0.46) + 'deg',
        )
      })
      if (!mq.matches) frame = requestAnimationFrame(draw)
    }
    function update() {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      last = performance.now()
      draw(last)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRect.height > 0
        update()
      },
      { rootMargin: '-1px 0px', threshold: [0, 0.001] },
    )
    observer.observe(layer.closest('.chapters')!)
    mq.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      mq.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('resize', update)
    }
  }, [mounted])
  return (
    <div className="flight" aria-hidden="true" ref={ref}>
      {mounted && flock.map(([key], i) => <Wings key={key} index={i} />)}
    </div>
  )
}
