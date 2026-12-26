import { memo, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Stack from './components/Stack'
import Hero from './sections/Hero'
import FeaturedWork from './sections/FeaturedWork'
import Journey from './sections/Journey'
import About from './sections/About'
import Fitness from './sections/Fitness'
import Photography from './sections/Photography'
import Certificates from './sections/Certificates'
import Footer from './components/Footer'
import { homeSection } from './homeRoute'

// Hydrate static sections in smaller tasks, but keep both sets of counters
// in the initial commit so scroll observers never edit unhydrated text.
const Chapters = memo(function Chapters({ active }) {
  return (
    <>
      <Suspense fallback={null}><FeaturedWork active={active} /></Suspense>
      <Journey />
      <Suspense fallback={null}><About /></Suspense>
    </>
  )
})

export default function App() {
  const [paused, setPaused] = useState(null)
  const camera = useRef(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function sync() { setPaused(media.matches) }
    // On client-rendered visits the fragment may precede its target.
    const target = location.hash.slice(1) || homeSection(location.pathname)
    if (target && target !== 'home' && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (paused !== false) return
    let cancelled = false
    let stop
    import('./motion').then(({ animatePage }) => {
      if (!cancelled) stop = animatePage(camera.current)
    }).catch(() => {
      // Collapse the empty camera track if the animation bundle is offline.
      if (!cancelled) setPaused(true)
    })
    return () => { cancelled = true; stop?.() }
  }, [paused])

  return (
    <div className="page" data-motion={paused === null ? 'auto' : paused ? 'paused' : 'playing'} id="home">
      <a className="skip" href="#work">Skip to projects</a>
      <Navbar />
      <main>
        <Hero active={paused === false} />
        <Stack paused={paused} toggle={() => setPaused(!paused)} />
        <Chapters active={paused === false} />
        <Photography cameraRef={camera} active={paused === false} />
        <Fitness />
        <Suspense fallback={null}><Certificates /></Suspense>
      </main>
      <Footer />
    </div>
  )
}
