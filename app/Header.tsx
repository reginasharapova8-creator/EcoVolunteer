'use client'
import { useRef, useState, useEffect, useLayoutEffect } from 'react'
import { Brand, nav, Icon, Join } from './ui'
export default function Header() {
  const [open, set] = useState(false),
    button = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        set(false)
        button.current?.focus()
      }
    }
    if (open) document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [open])
  useEffect(() => {
    const scroll = () =>
      document.documentElement.classList.toggle('scrolled', scrollY > 20)
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) set(false)
      }}
    >
      <div className="wrap bar">
        <Brand />
        <button
          className="menu"
          ref={button}
          aria-expanded={open}
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-controls="links"
          onClick={() => set(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav id="links" className={open ? 'open' : ''}>
          {nav.map(([id, text]) => (
            <a key={id} href={'/#' + id}>
              {text}
            </a>
          ))}
          <Join outline />
        </nav>
        <Join outline />
      </div>
    </header>
  )
}
