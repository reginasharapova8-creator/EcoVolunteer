'use client'
import { useRef, useState, useEffect } from 'react'
import { preload } from 'react-dom'
import { Icon } from './ui'
function Clip() {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!,
      mq = matchMedia('(prefers-reduced-motion: reduce)')
    const scene = v.closest('.scene')!
    let visible = false
    function update() {
      if (!visible || document.hidden || mq.matches) {
        v.pause()
        return
      }
      if (!v.src) {
        if (!scene.matches('.revealing, .full')) return
        activation.disconnect()
        v.src = '/life.mp4'
      }
      v.play().catch(() => {})
    }
    const activation = new MutationObserver(update)
    activation.observe(scene, { attributes: true, attributeFilter: ['class'] })
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      update()
    })
    io.observe(v)
    mq.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      activation.disconnect()
      io.disconnect()
      v.pause()
      mq.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return (
    <video
      ref={ref}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload="none"
      poster="/green780.webp"
      onPlaying={(e) => e.currentTarget.classList.add('ready')}
    />
  )
}
export default function Scene() {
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
  const ref = useRef<HTMLDivElement>(null),
    [full, set] = useState(false)
  useEffect(() => {
    const el = ref.current!,
      mq = matchMedia('(prefers-reduced-motion: reduce)')
    const base = el.querySelector('img')!
    let pixels: Uint8ClampedArray | undefined
    function map() {
      const canvas = document.createElement('canvas')
      canvas.width = 500
      canvas.height = 323
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(base, 0, 0, 500, 323)
        pixels = ctx.getImageData(0, 0, 500, 323).data
      }
    }
    if (base.complete && base.naturalWidth) map()
    base.addEventListener('load', map)
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame = 0,
      active = false
    let last = 0
    function step(now = performance.now()) {
      const mix = 1 - Math.exp(-Math.max(8, now - last) / 45)
      last = now
      x += (tx - x) * mix
      y += (ty - y) * mix
      el.style.setProperty('--x', x + 'px')
      el.style.setProperty('--y', y + 'px')
      frame = Math.hypot(tx - x, ty - y) > 0.1 ? requestAnimationFrame(step) : 0
    }
    function leave() {
      active = false
      el.classList.remove('revealing')
      cancelAnimationFrame(frame)
      frame = 0
    }
    function point(e: PointerEvent) {
      if (full || mq.matches) return
      const r = el.getBoundingClientRect()
      tx = e.clientX - r.x
      ty = e.clientY - r.y
      const u = tx / r.width,
        v = ty / r.height
      if (
        u < 0 ||
        u >= 1 ||
        v < 0 ||
        v >= 1 ||
        (pixels
          ? pixels[(Math.floor(v * 323) * 500 + Math.floor(u * 500)) * 4 + 3] <
            20
          : v < 0.22 || v > 0.89 - Math.abs(u - 0.5) * 0.85)
      )
        return leave()
      if (!active) {
        x = tx
        y = ty
        active = true
        el.classList.add('revealing')
      }
      if (!frame) {
        last = performance.now() - 16
        step()
      }
    }
    function release(e: PointerEvent) {
      if (e.pointerType !== 'mouse') leave()
    }
    el.addEventListener('pointermove', point)
    el.addEventListener('pointerdown', point)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointercancel', leave)
    el.addEventListener('pointerup', release)
    mq.addEventListener('change', leave)
    window.addEventListener('blur', leave)
    return () => {
      base.removeEventListener('load', map)
      leave()
      el.removeEventListener('pointermove', point)
      el.removeEventListener('pointerdown', point)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointercancel', leave)
      el.removeEventListener('pointerup', release)
      mq.removeEventListener('change', leave)
      window.removeEventListener('blur', leave)
    }
  }, [full])
  return (
    <>
      <div className="island">
        <div
          ref={ref}
          role="button"
          aria-label="Оживить скалу"
          aria-pressed={full}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              if (!e.repeat) set(!full)
            }
          }}
          onBlur={() => set(false)}
          onClick={(e) => {
            if (e.detail === 0) set(!full)
          }}
          className={'scene' + (full ? ' full' : '')}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            fetchPriority="high"
            draggable="false"
            src="/dry1561.webp"
            srcSet="/dry780.webp 780w, /dry1561.webp 1561w"
            sizes="(max-width: 850px) 100vw, 60vw"
            alt={
              full
                ? 'Цветущий остров с водопадом'
                : 'Парящая скала с сухим руслом'
            }
            width="1561"
            height="1008"
          />
          <div className="living">
            <div className="film">
              <Clip />
            </div>
          </div>
        </div>
        <div className="hint">
          <Icon name="cursor" />
          <span className="desktop">
            Проведи курсором по скале — верни ей жизнь
          </span>
          <span className="touch">Коснись скалы</span>
        </div>
      </div>
      <div className="tools">
        <a href="#about" aria-label="Листай вниз" className="next">
          <Icon name="down" />
          Листай вниз
        </a>
      </div>
    </>
  )
}
