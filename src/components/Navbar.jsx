import { useEffect, useRef } from 'react'
import { Arrow } from './Icons'

const links = ['Work', 'Journey', 'About', 'Photography', 'Fitness', 'Certificates']

export default function Navbar() {
  const menu = useRef(null)

  useEffect(() => {
    const sections = document.querySelectorAll('main > section[id], footer')
    const header = menu.current.closest('header')
    const links = header.querySelectorAll('.desktop-links a, .mobile-menu a')
    let observer
    function watchSections() {
      observer?.disconnect()
      const marker = Math.round(header.offsetHeight + innerHeight * .12)
      const below = Math.max(0, innerHeight - marker - 2)
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          for (const link of links) {
            if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location')
            else link.removeAttribute('aria-current')
          }
        }
      }, { rootMargin: `-${marker}px 0px -${below}px 0px` })
      sections.forEach(el => observer.observe(el))
    }
    watchSections()
    window.addEventListener('resize', watchSections)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', watchSections)
    }
  }, [])

  function close() {
    menu.current.open = false
  }

  const items = links.map(name => {
    const id = name.toLowerCase()
    return <a key={id} href={'#' + id} onClick={close}>{name}</a>
  })

  return (
    <header className="site-header">
      <nav className="wrap nav" aria-label="Primary navigation">
        <a href="#home" className="logo" aria-label="Rishabh Tripathi home" onClick={close}><img src="/rt.svg" width="62" height="34" alt="" /></a>
        <div className="desktop-links">{items}</div>
        <a href="#contact" className="pill contact-link" onClick={close}>Let’s talk <Arrow /></a>
        <details className="mobile-menu" ref={menu} onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) close()
        }} onKeyDown={e => {
          if (e.key === 'Escape') { close(); menu.current.querySelector('summary').focus() }
        }}>
          <summary aria-label="Navigation menu"><span /><span /></summary>
          <div>{items}</div>
        </details>
      </nav>
      <div className="progress" />
    </header>
  )
}
