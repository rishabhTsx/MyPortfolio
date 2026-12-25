import { CanvasTexture, SRGBColorSpace } from 'three'

export function texture(width, height, paint) {
  const surface = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement('canvas'), { width, height })
  const ctx = surface.getContext('2d')
  paint(ctx)
  const map = new CanvasTexture(ctx.canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

// One small CRT texture. Only upload new pixels when the expression changes.
export function makeScreen() {
  const map = texture(640, 480, () => {})
  const ctx = map.image.getContext('2d')
  let previous
  return {
    map,
    draw(blink, mode) {
      const key = mode + ':' + blink
      if (previous === key) return
      previous = key
      const bg = ctx.createRadialGradient(310, 210, 20, 320, 240, 380)
      bg.addColorStop(0, '#202c29')
      bg.addColorStop(0.75, '#15201d')
      bg.addColorStop(1, '#0b100f')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 640, 480)
      ctx.fillStyle = '#76f2bf'
      ctx.shadowColor = '#24c68b'
      ctx.shadowBlur = 16
      if (mode === 1) {
        ctx.font = 'bold 140px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('</>', 320, 282)
      } else if (mode === 2) {
        const heart = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000']
        heart.forEach((row, y) => [...row].forEach((on, x) => {
          if (on === '1') ctx.fillRect(192 + x * 32, 144 + y * 32, 32, 32)
        }))
      } else {
        for (const x of [202, 394]) {
          ctx.fillRect(x, blink ? 200 : 138, 44, blink ? 18 : 90)
        }
        for (const x of [160, 448]) ctx.fillRect(x, 260, 32, 37)
        for (const x of [192, 416]) ctx.fillRect(x, 297, 32, 32)
        ctx.fillRect(224, 329, 192, 32)
      }
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(10, 10, 10, .22)'
      for (let y = 0; y < 480; y += 5) ctx.fillRect(0, y, 640, 1.6)
      const reflection = ctx.createLinearGradient(50, 0, 160, 330)
      reflection.addColorStop(0, 'rgba(255,255,250,.14)')
      reflection.addColorStop(.55, 'rgba(255,255,255,.025)')
      reflection.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = reflection
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(620, 0)
      ctx.quadraticCurveTo(420, 218, 0, 310)
      ctx.fill()
      map.needsUpdate = true
    }
  }
}
