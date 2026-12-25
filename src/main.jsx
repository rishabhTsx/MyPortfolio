import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { homeSection } from './homeRoute'

const root = document.getElementById('root')
const section = homeSection(location.pathname)
// Let the browser lay out the first screen before measuring distant sections.
// Resolve all the real heights before motion reads the scroll positions.
async function hydrateHome() {
  const html = document.documentElement
  if (html.classList.contains('initial-layout')) {
    const pending = root.querySelectorAll('main > .chapter, .photography, footer')
    for (const element of pending) {
      if (location.hash || scrollY || document.hidden) break
      await new Promise(resolve => requestAnimationFrame(resolve))
      element.setAttribute('data-measured', '')
    }
    html.classList.remove('initial-layout')
    pending.forEach(element => element.removeAttribute('data-measured'))
  }
  hydrateRoot(root, <App />)
}
// Start the motion request before hydration queues the hero and calendar.
// App activates it only when motion is enabled and the document is ready.
if (section && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  import('./motion').catch(() => { /* The static page works offline. */ })
}
if (import.meta.env.DEV && !section) {
  import('./Reading').then(module => {
    const Reading = module.default
    createRoot(root).render(<Reading path={location.pathname.replace(/\/$|\.html$/, '')} />)
  })
} else if (root.hasChildNodes()) {
  hydrateHome()
} else {
  createRoot(root).render(<App />)
}
