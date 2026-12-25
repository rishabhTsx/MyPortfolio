import { useEffect, useRef, useState } from 'react'

function Annotation() {
  return (
    <svg className="annotation" aria-hidden="true" viewBox="0 0 122 96" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {/* Hand-lettered "drag me" and a loop back to the computer. */}
      <g transform="translate(6 7) rotate(9 50 15)">
        <path d="M12 15Q5 10 3 20T13 15L18 1Q10 27 15 24l5-4m2-7-3 11q6-14 10-10m10 1c-4-7-14 6-10 9q4 2 10-10-6 19 5 5m10-4c-4-6-13 4-10 9q4 3 11-11-5 26-12 23-5-4 16-13m10-9-3 11q11-21 8 0 12-21 9-5-2 9 5 1m1-1q12-5 7-8-6-1-8 8t13-1m8-16-4 13m-2 7 1-1" />
      </g>
      <path d="M88 46q7 19-12 23C52 75 56 43 69 55 80 67 54 92 11 77m13-6-14 6 10 13" />
    </svg>
  )
}

export default function Computer({ active }) {
  const canvas = useRef(null)
  const control = useRef(null)
  const [state, setState] = useState('poster')
  const [requested, setRequested] = useState(false)

  useEffect(() => {
    if (!active) return
    const connection = navigator.connection
    if (!requested && (connection?.saveData || /2g|3g/.test(connection?.effectiveType) ||
      matchMedia('(pointer: coarse)').matches)) {
      setState('opt-in')
      return
    }

    const el = canvas.current
    const button = control.current
    const controller = new AbortController()
    const { signal } = controller
    let loading = false, idle
    async function load() {
      if (loading) return
      loading = true
      try {
        const { mountScene } = await import('../scene/interaction')
        if (signal.aborted) return
        await mountScene(el, button, signal, () => setState('ready'), lost)
      } catch {
        // A lost connection or unsupported GPU should leave the poster in place.
        if (!signal.aborted) lost()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        if (window.requestIdleCallback) {
          idle = window.requestIdleCallback(load, { timeout: 1000 })
        } else {
          load()
        }
      }
    })
    observer.observe(el)
    function lost() { controller.abort(); setState('poster') }
    el.addEventListener('webglcontextlost', lost)
    return () => {
      controller.abort()
      if (idle !== undefined) window.cancelIdleCallback(idle)
      observer.disconnect()
      el.removeEventListener('webglcontextlost', lost)
      setState('poster')
    }
  }, [active, requested])

  const ready = active && state === 'ready'
  return (
    <div className="stage">
      <div className="stage-motion">
        <div className="art">
          <img className="poster" src="/computer.webp" loading="eager" fetchPriority="high" alt="A silver retro computer with a smiling mint-green pixel face" width="1152" height="1008" />
          <button className="model" type="button" ref={control} disabled={!ready} aria-label="Change the computer’s expression. Drag or press the arrow keys to turn it.">
            {active && <canvas ref={canvas} aria-hidden="true" />}
          </button>
          {ready && <Annotation />}
          <svg className="rays" aria-hidden="true" viewBox="0 0 60 54" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none">
            <path d="M4 29 22 39M23 8 36 31M49 4 48 23" />
          </svg>
          {active && state === 'opt-in' && <button className="load-model" onClick={() => { setRequested(true); setState('poster') }}>Load 3D</button>}
        </div>
      </div>
    </div>
  )
}
