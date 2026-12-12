'use client'
import { useEffect } from 'react'
export default function Reveal() {
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const hero = document.querySelector<HTMLElement>('.hero')!
    const rows = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.statement h2 span,.statement em,.statement p,.poem h2,.plans article,#help li,#join h2',
      ),
    )
    const verses = Array.from(
      document.querySelectorAll<HTMLElement>('.verses p'),
    ).map((p) => ({ p, words: Array.from(p.children) as HTMLElement[] }))
    const clamp = (v: number) => Math.max(0, Math.min(1, v))
    let id = 0
    function paint() {
      id = 0
      const h = innerHeight
      const pos = rows.map((el) => el.getBoundingClientRect().top)
      const bounds = verses.map(({ p }) => p.getBoundingClientRect())
      hero.style.setProperty(
        '--depth',
        String(mq.matches ? 0 : clamp(scrollY / h)),
      )
      document.documentElement.style.setProperty(
        '--read',
        String(clamp(scrollY / (document.documentElement.scrollHeight - h))),
      )
      rows.forEach((el, i) => {
        const progress = mq.matches ? 1 : clamp((h - pos[i]) / (h * 0.32))
        el.style.setProperty('--unfold', progress.toFixed(3))
      })
      verses.forEach(({ words }, i) => {
        const box = bounds[i]
        const level = mq.matches
          ? 1
          : clamp((h * 0.83 - box.top) / (box.height + h * 0.12))
        words.forEach((w, j) => {
          const opacity = (
            0.58 +
            0.42 * clamp((level * (words.length + 4) - j) / 5)
          ).toFixed(2)
          if (w.style.opacity !== opacity) w.style.opacity = opacity
        })
      })
    }
    function update() {
      if (!id) id = requestAnimationFrame(paint)
    }
    paint()
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    mq.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(id)
      ro.disconnect()
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
      mq.removeEventListener('change', update)
      document.documentElement.style.removeProperty('--read')
    }
  }, [])
  return null
}
