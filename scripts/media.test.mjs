import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import test from 'node:test'
import sharp from 'sharp'
import ffmpeg from '@ffmpeg-installer/ffmpeg'

test('incremental media, missing outputs and partial source collections', async t => {
  const cwd = mkdtempSync(resolve(tmpdir(), 'portfolio-media-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const path = name => resolve(cwd, name)
  const run = () => execFileSync(process.execPath, [resolve('scripts/media.mjs')], { cwd, encoding: 'utf8' })
  const assets = () => JSON.parse(readFileSync(path('src/data/media-manifest.json')))
  mkdirSync(path('src/data'), { recursive: true })
  run()
  const image = background => sharp({ create: { width: 80, height: 64, channels: 3, background } })
  await image('red').png().toFile(path('photos/a.png'))
  await image('blue').png().toFile(path('media/images/b.png'))
  const fixture = args => execFileSync(ffmpeg.path, ['-v', 'error', '-f', 'lavfi', '-i', ...args], { cwd })
  fixture(['color=size=80x64', '-t', '0.2', 'media/videos/demo.mp4'])
  fixture(['anullsrc', '-t', '0.2', 'media/audio/silence.wav'])
  assert.match(run(), /Optimized: 4/)
  const first = assets()
  const video = path('public' + first['videos/demo.mp4'].src)
  const poster = path('public' + first['videos/demo.mp4'].poster)
  const audio = path('public' + first['audio/silence.wav'].src)
  const times = () => [video, poster, audio, path('src/data/media-manifest.json')].map(p => statSync(p).mtimeMs)
  const initial = times()
  assert.match(run(), /Optimized: 0 Skipped: 4/)
  assert.deepEqual(times(), initial)
  await image('green').png().toFile(path('media/images/b.png'))
  assert.match(run(), /Optimized: 1 Skipped: 3/)
  assert.notEqual(assets()['images/b.png'].src, first['images/b.png'].src)
  rmSync(poster)
  rmSync(path('media/audio/silence.wav'))
  assert.match(run(), /Optimized: 1 Skipped: 2/)
  assert.equal(statSync(video).mtimeMs, initial[0])
  assert.ok(statSync(poster).size)
  assert.deepEqual(assets()['audio/silence.wav'], first['audio/silence.wav'])
})
