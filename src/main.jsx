import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { homeSection } from './homeRoute'

const root = document.getElementById('root')
const section = homeSection(location.pathname)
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
  hydrateRoot(root, <App />)
} else {
  createRoot(root).render(<App />)
}
