import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import sharp from 'sharp'
import { origin } from './seo.mjs'
import { profile } from '../src/data/profile.js'

const read = path => readFile('dist' + path, 'utf8')
const robots = await read('/robots.txt')
assert(robots.includes('Allow: /') && robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
const sitemap = await read('/sitemap.xml')
const missing = await read('/404.html')
assert(missing.includes('Page not found') && missing.includes('Back to home</a>'))
assert(missing.includes('name="robots" content="noindex"') && !sitemap.includes('/404'))
assert(!missing.includes('type="module"'))
assert(!missing.includes('rel="canonical"') && !missing.includes('property="og:'))
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
const titles = new Set(), descriptions = new Set(), links = new Map()
const range = (text, min, max) => assert(text.length >= min && text.length <= max, text.length + ' characters in ' + text)
const decode = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"')
for (const url of urls) {
  assert.equal(new URL(url).origin, origin)
  const path = new URL(url).pathname
  const html = await read(path === '/' ? '/index.html' : path + '.html')
  const body = html.split('<body>')[1]
  const head = html.split('</head>')[0]
  const preview = head.split('<style>')[0].slice(0, 4096)
  const title = decode(preview.match(/<title>(.+?)<\/title>/)[1])
  const tags = {}
  for (const [tag, attr, name, value] of head.matchAll(/<meta (name|property)="([^"]+)" content="([^"]+)"/g)) {
    assert(preview.includes(tag), 'Late metadata on ' + path + ': ' + name)
    assert(!Object.hasOwn(tags, name), 'Duplicate metadata on ' + path + ': ' + name)
    assert.equal(attr, name.startsWith('og:') ? 'property' : 'name')
    tags[name] = decode(value)
  }
  range(title, 50, 60)
  range(tags.description, 140, 155)
  titles.add(title)
  descriptions.add(tags.description)
  assert.equal(head.match(/rel="canonical"/g)?.length, 1)
  assert(preview.includes('<link rel="canonical" href="' + url + '"'))
  assert.equal(tags['og:url'], url)
  assert.equal(tags['og:type'], ['/', '/notes'].includes(path) ? 'website' : 'article')
  assert.equal(tags['twitter:card'], 'summary_large_image')
  assert.equal(tags['og:image:secure_url'], tags['og:image'])
  assert.equal(tags['og:image:type'], 'image/jpeg')
  assert(tags['og:image:alt'])
  assert.equal(tags['twitter:image:alt'], tags['og:image:alt'])
  for (const prefix of ['og:', 'twitter:']) {
    assert.equal(tags[prefix + 'title'], title)
    assert.equal(tags[prefix + 'description'], tags.description)
    assert.equal(tags[prefix + 'image'], tags['og:image'])
  }
  const image = new URL(tags['og:image'])
  assert.equal(image.origin, origin)
  const { format, width, height } = await sharp('dist' + image.pathname).metadata()
  assert.equal(format, 'jpeg')
  assert.deepEqual([width, height], [1200, 630])
  assert.equal(tags['og:image:width'], String(width))
  assert.equal(tags['og:image:height'], String(height))
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(graph['@graph'][0].image, origin + profile.portrait)
  assert.equal(graph['@graph'][1].url, url)
  assert.equal(graph['@graph'][1].image, image.href)
  const headings = [...body.matchAll(/<h([1-6])\b/g)].map(m => Number(m[1]))
  assert.equal(headings.filter(h => h === 1).length, 1, path)
  assert(headings[0] === 1 && headings.every((h, i) => !i || h <= headings[i - 1] + 1))
  for (const landmark of ['header', 'nav', 'main', 'article', 'footer']) assert(body.includes('<' + landmark), path)
  if (path === '/') {
    assert(body.includes('src="' + profile.portrait + '"'))
    assert(tags['og:image:alt'].includes(profile.name))
    assert.match(image.pathname, /^\/social\/rishabh-tripathi-[a-f0-9]{12}\.jpg$/)
    for (const term of ['Concentrix', 'Loom &amp; Legacy', 'full-stack developer in Delhi, India']) assert(body.includes(term))
  } else assert(!html.includes('type="module"'), path)
  if (path.startsWith('/projects/')) {
    const text = [...body.matchAll(/<section>(.*?)<\/section>/gs)].map(m => m[1].replace(/<[^>]+>/g, ' ')).join(' ')
    assert(text.trim().split(/\s+/).length >= 300, path)
  }
  for (const [tag] of body.matchAll(/<img\b[^>]*>/g)) {
    assert(tag.includes('alt="'), tag)
    await access('dist' + tag.match(/ src="([^"]+)"/)[1])
  }
  const paths = [...body.matchAll(/<a\b[^>]* href="(\/[^"#]*)/g)].map(m => m[1]).filter(p => !p.includes('.'))
  links.set(url, paths.map(p => origin + p))
}
const reachable = new Set([origin + '/'])
for (const url of reachable) {
  assert(links.has(url), url)
  for (const dest of links.get(url)) reachable.add(dest)
}
assert.equal(titles.size, urls.length)
assert.equal(descriptions.size, urls.length)
assert.deepEqual(reachable, new Set(urls))
console.log('Audited', urls.length, 'static pages, internal links, structured data, social images and crawler files.')
