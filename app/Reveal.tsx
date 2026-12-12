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
    const lines = Array.from(
      document.querySelectorAll<HTMLElement>('.verses p'),
    )
    const verses: { p: HTMLElement; words: HTMLElement[] }[] = []
    // Keep native text in the initial document and split the poem only when near it.
    const poem = document.querySelector<HTMLElement>('.verses')!
    function split() {
      if (mq.matches || verses.length) return
      observer.disconnect()
      for (const p of lines) {
        const words = (p.textContent || '')
          .split(' ')
          .map((word, index, all) => {
            const span = document.createElement('span')
            span.textContent = word + (index < all.length - 1 ? ' ' : '')
            return span
          })
        p.replaceChildren(...words)
        verses.push({ p, words })
      }
      update()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) split()
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(poem)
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
            0.72 +
            0.28 * clamp((level * (words.length + 4) - j) / 5)
          ).toFixed(2)
          if (w.style.opacity !== opacity) w.style.opacity = opacity
        })
      })
    }
    function update() {
      if (!id) id = requestAnimationFrame(paint)
    }
    // A cold load starts at the top. Avoid measuring every chapter before scrolling.
    if (scrollY > 0) update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    function motionChanged() {
      if (!mq.matches && !verses.length) {
        observer.unobserve(poem)
        observer.observe(poem)
      }
      update()
    }
    mq.addEventListener('change', motionChanged)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(id)
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
      mq.removeEventListener('change', motionChanged)
      document.documentElement.style.removeProperty('--read')
    }
  }, [])
  return null
}
