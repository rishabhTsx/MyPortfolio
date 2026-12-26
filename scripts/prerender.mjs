import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import sharp from 'sharp'
import { dirname } from 'node:path'
import { head, origin } from './seo.mjs'
import { createServer } from 'vite'

// Keep the face inside the center square for compact chat previews.
async function portraitCard(portrait) {
  const jpeg = await sharp('public' + portrait)
    .resize(540, 540)
    .extend({ top: 45, bottom: 45, left: 330, right: 330 })
    .composite([{ input: 'scripts/portrait-frame.svg' }])
    .jpeg({ quality: 88 })
    .toBuffer()
  const version = createHash('sha256').update(jpeg).digest('hex').slice(0, 12)
  const path = '/social/rishabh-tripathi-' + version + '.jpg'
  await writeFile('dist' + path, jpeg)
  return path
}

// Give static hosts a complete document, including all links and disclosures.
// Use the same components for the HTML and for client-side hydration.
const vite = await createServer({
  cacheDir: 'node_modules/.vite-prerender',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  const { default: Reading } = await vite.ssrLoadModule('/src/Reading.jsx')
  const { default: NotFound, NotFoundHead } = await vite.ssrLoadModule('/src/NotFound.jsx')
  const { pages, cases } = await vite.ssrLoadModule('/src/data/writing.js')
  const { profile } = await vite.ssrLoadModule('/src/data/profile.js')
  let template = await readFile('dist/index.html', 'utf8')
  // Keep the dev page and production preview copy in sync with index.html.
  const home = {
    path: '/',
    title: template.match(/<title>(.+?)<\/title>/)[1].replaceAll('&amp;', '&'),
    description: template.match(/<meta name="description" content="([^"]+)"/)[1].replaceAll('&amp;', '&'),
  }
  // The only stylesheet is small. Inline it so a slow connection can paint
  // the complete page in the first response, with no blocking CSS request.
  const stylesheet = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
  if (stylesheet) {
    const css = await readFile('dist' + stylesheet[1], 'utf8')
    const font = css.match(/url\(([^)]*manrope[^)]*\.woff2)\)/)?.[1]
    const preload = font ? `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin>` : ''
    template = template.replace(stylesheet[0], () => preload + '<style>' + css + '</style>')
  }
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing root')
  // Some unfurlers only read the first few KB. Put all preview tags before inline CSS.
  template = template.replace(/<title>.*?<\/title>/, '<!--metadata-->').replace(/<meta name="description"[^>]+>/, '')
  const secondary = template
    .replace(/<link rel="preload" href="\/computer.webp"[^>]+>/, '')
    .replace(/<script type="module"[^>]*><\/script>/g, '')
  const missing = secondary
    .replace('<!--metadata-->', () => renderToString(createElement(NotFoundHead)))
    .replace('<div id="root"></div>', () => '<div id="root">' + renderToString(createElement(NotFound)) + '</div>')
  await writeFile('dist/404.html', missing)
  await mkdir('dist/social', { recursive: true })
  const portrait = await portraitCard(profile.portrait)
  const urls = []
  for (const page of [home, ...pages]) {
    const isHome = page === home
    const project = page.path.startsWith('/projects/') && page.project
    const social = project ? '/social/' + project.slug + '.jpg' : portrait
    if (project) {
      const src = project.video ? 'public' + project.video.poster :
        project.banner ? 'public/projects/' + project.banner + '-1280.webp' :
        'public/images/' + project.image + '.webp'
      await sharp(src).resize(1200, 630, { fit: 'contain', background: '#17211f' })
        .flatten({ background: '#eaf0ed' }).jpeg({ quality: 86 }).toFile('dist' + social)
    }
    const markup = renderToString(createElement(isHome ? App : Reading, { path: page.path }))
    const html = (isHome ? template.replace('</head>',
      `<script>if(location.pathname==='/'&&!location.hash&&performance.getEntriesByType('navigation')[0]?.type==='navigate')document.documentElement.classList.add('initial-layout')</script></head>`) : secondary)
      .replace('<!--metadata-->', () => head(page, profile, social, cases))
      .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>')
    const file = isHome ? 'dist/index.html' : 'dist' + page.path + '.html'
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html)
    urls.push('  <url><loc>' + origin + page.path + '</loc></url>')
  }
  await writeFile('dist/sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, '</urlset>', '',
  ].join('\n'))
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
} finally {
  await vite.close()
}
