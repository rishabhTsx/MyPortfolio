// A fixed halftone screen. Each dot remembers when the brush last passed it.
// Keep pointer work outside React and stop requesting frames once the ink fades.
export function footerTrail(footer) {
  const canvas = footer.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const pitch = 4
  const lifetime = 1650
  const followTime = 45
  let columns, rows, radius, expiry, previous, target, frame
  let width = 0
  let height = 0
  let lastUpdate = 0

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 1.5)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.scale(ratio, ratio)
    columns = Math.ceil(width / pitch)
    rows = Math.ceil(height / pitch)
    radius = Math.min(37, Math.max(16, columns * .092))
    expiry = new Float64Array(columns * rows)
    previous = null
  }

  function paint(time) {
    // Ease toward the pointer at the same rate on 60 Hz and 120 Hz displays.
    const elapsed = time - lastUpdate
    const start = previous && elapsed < 180 ? previous : target
    const follow = 1 - Math.exp(-elapsed / followTime)
    const x = start.x + (target.x - start.x) * follow
    const y = start.y + (target.y - start.y) * follow
    const dx = x - start.x
    const dy = y - start.y
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (radius * .15)))
    for (let step = 1; step <= steps; step++) {
      const cx = start.x + dx * step / steps
      const cy = start.y + dy * step / steps
      const stamp = time - elapsed * (1 - step / steps)
      for (let row = Math.max(0, Math.floor(cy - radius)); row < Math.min(rows, cy + radius); row++) {
        const v = (row - cy) / radius
        for (let col = Math.max(0, Math.floor(cx - radius)); col < Math.min(columns, cx + radius); col++) {
          const u = (col - cx) / radius
          const distance = u * u + v * v
          if (distance >= 1) continue
          const i = row * columns + col
          expiry[i] = Math.max(expiry[i], stamp + lifetime * (1 - distance * distance))
        }
      }
    }
    previous = { x, y }
    lastUpdate = time
    if (Math.hypot(target.x - x, target.y - y) < .5) target = null
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height)
    frame = 0
    if (target) paint(time)
    if (time - lastUpdate >= lifetime) return
    ctx.fillStyle = '#19775c'
    ctx.beginPath()
    for (let i = 0; i < expiry.length; i++) {
      if (expiry[i] <= time) continue
      const col = i % columns
      const row = Math.floor(i / columns)
      const intensity = ((expiry[i] - time) / lifetime) ** .85
      const size = Math.min(pitch, pitch * intensity * ((row + col) % 2 ? 1.5 : 1.04))
      ctx.rect(col * pitch - size / 2, row * pitch - size / 2, size, size)
    }
    ctx.fill()

    // Light up only the portions of the background grid touched by the brush.
    ctx.globalCompositeOperation = 'source-atop'
    ctx.fillStyle = '#76e0b3a0'
    const grid = Math.max(40, innerWidth / 20)
    for (let x = 0; x < width; x += grid) ctx.fillRect(x, 0, 1, height)
    for (let y = 0; y < height; y += grid) ctx.fillRect(0, y, width, 1)
    ctx.globalCompositeOperation = 'source-over'
    frame = requestAnimationFrame(draw)
  }

  function move(event) {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
    const rect = canvas.getBoundingClientRect()
    target = { x: (event.clientX - rect.left) / pitch, y: (event.clientY - rect.top) / pitch }
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function leave() {
    previous = null
    target = null
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    leave()
    expiry?.fill(0)
    ctx.clearRect(0, 0, width, height)
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) clear()
  })
  observer.observe(footer)
  footer.addEventListener('pointermove', move, { passive: true })
  footer.addEventListener('pointerdown', move, { passive: true })
  footer.addEventListener('pointerleave', leave)
  footer.addEventListener('pointercancel', leave)
  return () => {
    observer.disconnect()
    footer.removeEventListener('pointermove', move)
    footer.removeEventListener('pointerdown', move)
    footer.removeEventListener('pointerleave', leave)
    footer.removeEventListener('pointercancel', leave)
    clear()
  }
}
