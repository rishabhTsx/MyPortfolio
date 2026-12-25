import { mkdir } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'
import { createServer } from 'vite'

// Keep the original artwork editable. Only the ring and aperture move, so the
// browser can composite small bitmaps without rasterising vector textures.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const { default: Camera } = await vite.ssrLoadModule('/scripts/CameraArtwork.jsx')
  await mkdir('public/camera', { recursive: true })
  for (const layer of ['body', 'lens', 'iris', 'reflection']) {
    const svg = renderToStaticMarkup(createElement(Camera, { layer }))
    let image = sharp(Buffer.from(svg))
    if (layer !== 'body') {
      const size = layer === 'lens' ? 560 : 360
      image = image.extract({ left: 646 - size / 2, top: 450 - size / 2, width: size, height: size })
    }
    await image.webp({ quality: 80 }).toFile('public/camera/' + layer + '.webp')
  }
} finally {
  await vite.close()
}
