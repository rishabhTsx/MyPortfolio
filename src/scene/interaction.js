const turn = 2 * Math.PI
const nearestTurn = angle => Math.round(angle / turn) * turn

// Keep model construction and shader compilation off the scrolling thread.
// Only transfer a fresh canvas, and keep the poster visible until first draw.
async function createView(canvas, signal, ready, lost) {
  if (canvas.transferControlToOffscreen && window.Worker) {
    const worker = new Worker(new URL('./render.worker.js', import.meta.url), { type: 'module' })
    signal.addEventListener('abort', () => worker.terminate(), { once: true })
    worker.onerror = lost
    // A slow download can finish halfway down the page. Start the GPU only
    // when the worker is available AND the computer is still on screen.
    let started = false
    let size
    worker.onmessage = ({ data }) => {
      if (signal.aborted) return
      if (data === 'loaded') {
        let frame
        let lastScroll
        function start() {
          if (signal.aborted) return
          // Don't compile shaders midway through a fling back to the hero.
          if (!size || scrollY !== lastScroll) {
            lastScroll = scrollY
            frame = requestAnimationFrame(start)
            return
          }
          visible.disconnect()
          const surface = canvas.transferControlToOffscreen()
          worker.postMessage({ surface }, [surface])
          worker.postMessage(size)
          worker.postMessage({ pose: [] })
          started = true
        }
        const visible = new IntersectionObserver(([entry]) => {
          cancelAnimationFrame(frame)
          if (entry.isIntersecting) start()
        })
        signal.addEventListener('abort', () => {
          cancelAnimationFrame(frame)
          visible.disconnect()
        }, { once: true })
        visible.observe(canvas)
      }
      if (data === 'ready') ready()
      if (data === 'lost') lost()
    }
    return {
      resize(width, dpr) {
        size = { width, dpr }
        if (started) worker.postMessage(size)
      },
      draw(...pose) {
        if (started) worker.postMessage({ pose })
      },
    }
  }
  const { studio } = await import('./studio')
  if (signal.aborted) return
  const view = studio(canvas)
  signal.addEventListener('abort', view.dispose, { once: true })
  await view.prepare()
  if (signal.aborted) return
  ready()
  return view
}

export async function mountScene(canvas, button, signal, ready, lost) {
  const view = await createView(canvas, signal, ready, lost)
  if (signal.aborted) return
  const on = (target, event, fn) => target.addEventListener(event, fn, { signal })
  let yaw = 0, pitch = 0, toYaw = 0, toPitch = 0
  let drag, spring, held = false, dragged = false
  let mode = 0, blink = false, visible = true
  let frame, lastTime, timer
  let width, pixelRatio

  function render(time) {
    frame = null
    if (!visible || document.hidden) return
    const dt = lastTime == null ? 1 / 60 : Math.min(.05, (time - lastTime) / 1000)
    lastTime = time
    if (spring) {
      // Exact underdamped response from rest. A dropped frame cannot destabilize it.
      spring.time += dt
      const t = spring.time
      const factor = Math.exp(-8 * t) * (Math.cos(12 * t) + 8 / 12 * Math.sin(12 * t))
      yaw = spring.yaw * factor
      pitch = spring.pitch * factor
      if (t >= 1 || Math.exp(-8 * t) * spring.distance < .0006) {
        spring = null
        yaw = pitch = 0
      }
    } else {
      const ease = 1 - Math.exp(-(drag ? 28 : 14) * dt)
      yaw += (toYaw - yaw) * ease
      pitch += (toPitch - pitch) * ease
    }
    view.draw(yaw, pitch, blink, mode)
    if (spring || Math.abs(toYaw - yaw) + Math.abs(toPitch - pitch) > .0006) requestDraw()
    else lastTime = null
  }
  function requestDraw() {
    if (visible && !document.hidden) frame ??= requestAnimationFrame(render)
  }
  function resize() {
    const next = canvas.clientWidth
    const dpr = Math.min(devicePixelRatio, 2)
    if (!next || (width === next && pixelRatio === dpr)) return
    width = next
    pixelRatio = dpr
    view.resize(width, pixelRatio)
    requestDraw()
  }
  function reset() {
    drag = null
    held = false
    toYaw = toPitch = 0
    if (spring) return
    // Equivalent angles avoid unwinding every turn on release.
    yaw -= nearestTurn(yaw)
    pitch -= nearestTurn(pitch)
    spring = { yaw, pitch, distance: Math.hypot(yaw, pitch), time: 0 }
    requestDraw()
  }
  function scheduleBlink() {
    clearTimeout(timer)
    if (!visible || document.hidden) {
      reset()
      spring = lastTime = null
      yaw = pitch = 0
      blink = false
      return
    }
    requestDraw()
    timer = setTimeout(() => {
      blink = !blink
      scheduleBlink()
    }, blink ? 145 : 3600)
  }
  const size = new ResizeObserver(resize)
  const proximity = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    scheduleBlink()
  })
  size.observe(canvas)
  proximity.observe(canvas)
  on(document, 'visibilitychange', scheduleBlink)
  on(window, 'blur', reset)
  on(button, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return
    button.setPointerCapture(e.pointerId)
    spring = null
    toYaw = yaw
    toPitch = pitch
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, speed: turn / (canvas.clientWidth * .8) }
    dragged = false
  })
  on(button, 'pointermove', e => {
    if (!e.isPrimary) return
    if (drag) {
      if (drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (!dragged && Math.hypot(dx, dy) < 5) return
      dragged = held = true
      toYaw = drag.yaw - dx * drag.speed
      toPitch = drag.pitch + dy * drag.speed
    } else if (!held && e.pointerType === 'mouse') {
      spring = null
      toYaw = (e.offsetX / canvas.clientWidth - .5) * .34
      toPitch = (.5 - e.offsetY / canvas.clientHeight) * .14
    }
    requestDraw()
  })
  on(button, 'pointerup', e => {
    if (drag?.id !== e.pointerId) return
    drag = null
    // A mouse can re-grab the same pose. Touch has no subsequent hover exit.
    if (e.pointerType !== 'mouse' || !button.contains(document.elementFromPoint(e.clientX, e.clientY))) reset()
  })
  on(button, 'lostpointercapture', e => { if (drag?.id === e.pointerId) reset() })
  on(button, 'pointercancel', reset)
  on(button, 'pointerleave', reset)
  on(button, 'blur', reset)
  on(button, 'click', e => {
    if (dragged && e.detail) return
    mode = (mode + 1) % 3
    requestDraw()
  })
  on(button, 'keydown', e => {
    if (e.key === 'Escape') reset()
    const step = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!step || drag) return
    e.preventDefault()
    if (spring) {
      spring = null
      toYaw = yaw
      toPitch = pitch
    }
    held = true
    toYaw += step[0] * turn / 24
    toPitch += step[1] * turn / 24
    requestDraw()
  })

  signal.addEventListener('abort', () => {
    size.disconnect()
    proximity.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(timer)
  }, { once: true })
  resize()
  view.draw()
}
