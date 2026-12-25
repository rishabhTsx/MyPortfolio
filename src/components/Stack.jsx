import { memo, Suspense, useLayoutEffect, useRef } from 'react'
import { Spark } from './Icons'

const multicolor = new Set([
  'amazonwebservices', 'java', 'redis', 'jsonwebtokens', 'html5', 'css',
  'javascript', 'typescript', 'tanstack', 'googlegemini', 'vite',
])

const brandColors = {
  react: '#61dafb', tailwindcss: '#06b6d4', sass: '#cc6699', redux: '#764abc',
  npm: '#cb3837', threedotjs: '#000', gsap: '#88ce02', git: '#f05032', github: '#181717',
  docker: '#2496ed', nodedotjs: '#5fa04e', langchain: '#7fc8ff', langgraph: '#1c3c3c',
  langsmith: '#1c3c3c', mongodb: '#47a248', mongoose: '#880000', express: '#000',
  oauth: '#000', postman: '#ff6c37', razorpay: '#0c2451', modelcontextprotocol: '#000',
}

const rows = [
  [
    ['React', 'react'], ['TypeScript', 'typescript'], ['AWS', 'amazonwebservices'],
    ['JavaScript (ES6+)', 'javascript'], ['Tailwind CSS', 'tailwindcss'], ['Java', 'java'],
    ['HTML5', 'html5'], ['CSS3', 'css'], ['SCSS', 'sass'], ['Redux Toolkit', 'redux'],
    ['Redux Thunk', 'redux'], ['Context API', 'react'], ['TanStack Query', 'tanstack'],
    ['Vite', 'vite'], ['npm', 'npm'], ['Three.js', 'threedotjs'], ['GSAP', 'gsap'],
    ['Git', 'git'], ['GitHub', 'github'], ['Data structures & algorithms', 'dsa'],
  ],
  [
    ['Docker', 'docker'], ['Redis', 'redis'], ['Node.js', 'nodedotjs'],
    ['LangChain', 'langchain'], ['LangGraph', 'langgraph'], ['LangSmith', 'langsmith'],
    ['MongoDB', 'mongodb'], ['Mongoose', 'mongoose'], ['Express.js', 'express'],
    ['REST APIs', 'rest'], ['JWT', 'jsonwebtokens'], ['OAuth 2.0', 'oauth'],
    ['Postman', 'postman'], ['Razorpay', 'razorpay'], ['Gemini API', 'googlegemini'],
    ['LLM integration', 'llm'], ['RAG', 'rag'], ['MCP', 'modelcontextprotocol'],
    ['OOP', 'oop'], ['SOLID principles', 'solid'], ['Low-level design', 'design'],
  ],
]

const StackItems = memo(function StackItems({ items }) {
  return items.map(([name, icon]) => (
    <li key={name} style={{ '--brand': brandColors[icon] ?? 'var(--accent)' }}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <use href={'/stack.svg#' + icon} width="24" height="24" />
        {multicolor.has(icon) && <use href={'/stack.svg#' + icon + '-color'} width="24" height="24" />}
      </svg>
      {name}<Spark />
    </li>
  ))
})

function StackRow({ items, reverse, paused }) {
  const windowRef = useRef(null)

  useLayoutEffect(() => {
    if (paused !== false) return
    const viewport = windowRef.current
    const track = viewport.firstElementChild
    const list = track.firstElementChild
    let animation
    let width = 0
    let frame, drag
    const hover = window.matchMedia('(any-hover: hover)')
    let rate = hover.matches && viewport.matches(':hover') ? .2 : 1

    // Keep the track's current position even when a pointer reverses mid-ease.
    function easeTo(target) {
      cancelAnimationFrame(frame)
      const from = rate
      const start = performance.now()
      const duration = target === 1 ? 650 : 420
      function tick(now) {
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        rate = from + (target - from) * t * t * (3 - 2 * t)
        animation?.updatePlaybackRate(rate)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    function slow(event) {
      if (drag) return
      if (hover.matches && event.pointerType !== 'touch') easeTo(.2)
    }
    function resume() { if (!drag) easeTo(1) }

    function grab(event) {
      if (event.button !== 0 || !event.isPrimary || !animation) return
      cancelAnimationFrame(frame)
      viewport.setPointerCapture(event.pointerId)
      drag = { id: event.pointerId, x: event.clientX }
      viewport.classList.add('dragging')
      rate = 0
      animation.pause()
    }
    function move(event) {
      if (drag?.id !== event.pointerId) return
      const duration = animation.effect.getTiming().duration
      const delta = (event.clientX - drag.x) * (reverse ? 1 : -1)
      drag.x = event.clientX
      const position = animation.currentTime + delta * duration / width
      animation.currentTime = (position % duration + duration) % duration
    }
    function release(event) {
      if (drag?.id !== event.pointerId) return
      drag = null
      viewport.classList.remove('dragging')
      animation.playbackRate = 0
      animation.play()
      easeTo(event.pointerType !== 'touch' && hover.matches && viewport.matches(':hover') ? .2 : 1)
    }

    // Measure one copy after layout. Only the compositor moves the track.
    function sync() {
      const next = list.getBoundingClientRect().width
      if (!next || next === width) return
      // Manual scrolling can reach the second copy. Resume at the equivalent
      // point in the first so the reverse row never starts at a negative time.
      const progress = animation?.effect.getComputedTiming().progress ?? (viewport.scrollLeft % next) / next
      animation?.cancel()
      viewport.scrollLeft = 0
      width = next
      const duration = 1000 * width / (innerWidth < 768 ? 38 : 52)
      animation = track.animate(
        [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }],
        { duration, iterations: Infinity, direction: reverse ? 'reverse' : 'normal' },
      )
      animation.currentTime = (reverse ? 1 - progress : progress) * duration
      animation.updatePlaybackRate(rate)
    }
    const observer = new ResizeObserver(sync)
    observer.observe(list)
    viewport.addEventListener('pointerenter', slow)
    viewport.addEventListener('pointerleave', resume)
    viewport.addEventListener('pointerdown', grab)
    viewport.addEventListener('pointermove', move)
    viewport.addEventListener('lostpointercapture', release)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('pointerenter', slow)
      viewport.removeEventListener('pointerleave', resume)
      viewport.removeEventListener('pointerdown', grab)
      viewport.removeEventListener('pointermove', move)
      viewport.removeEventListener('lostpointercapture', release)
      viewport.classList.remove('dragging')
      observer.disconnect()
      // Hand the same position to native scrolling when motion is paused.
      const progress = animation?.effect.getComputedTiming().progress ?? 0
      animation?.cancel()
      viewport.scrollLeft = progress * width
    }
  }, [paused, reverse])

  return (
    <div className="stack-window" ref={windowRef} tabIndex={paused ? 0 : undefined}>
      <div className="stack-track">
        <ul><Suspense fallback={null}><StackItems items={items} /></Suspense></ul>
        <ul aria-hidden="true"><Suspense fallback={null}><StackItems items={items} /></Suspense></ul>
      </div>
    </div>
  )
}

export default function Stack({ paused, toggle }) {
  return (
    <section className="stack" aria-label="Technologies I use">
      <div className="wrap stack-inner">
        <div className="stack-rows">
          <StackRow items={rows[0]} paused={paused} />
          <StackRow items={rows[1]} paused={paused} reverse />
        </div>
        <button className="motion-control" type="button" aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'} onClick={toggle}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M3 1 15 8 3 15Z' : 'M3 2h3v12H3zm7 0h3v12h-3z'} />
          </svg>
        </button>
      </div>
    </section>
  )
}
