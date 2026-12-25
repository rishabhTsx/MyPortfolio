import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import contributions from './api/contributions.js'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { homeSection } from './src/homeRoute.js'

function githubApi(server) {
  server.middlewares.use('/api/contributions', contributions)
}

function previewPages(server) {
  githubApi(server)
  const output = join(server.config.root, server.config.build.outDir)
  // Vite resolves real assets and extensionless HTML pages before this hook.
  return () => server.middlewares.use(async (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) return next()
    const path = req.url.split('?')[0]
    if (path !== '/404.html' && path.endsWith('.html') && existsSync(join(output, path))) return next()
    if (homeSection(path)) {
      req.url = '/index.html'
      return next()
    }
    try {
      const html = await readFile(join(output, '404.html'))
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(html)
    } catch (error) {
      next(error)
    }
  })
}

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), {
    name: 'github-contributions',
    configureServer: githubApi,
    configurePreviewServer: previewPages,
  }],
  server:{
    allowedHosts: [
      "cardinally-lendable-valencia.ngrok-free.dev"
    ]
  },
  build: {
    rollupOptions: {
      output: {
        // Keep both Three.js vendor chunks cacheable across scene changes.
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl'
        },
      },
    },
  },
}))
