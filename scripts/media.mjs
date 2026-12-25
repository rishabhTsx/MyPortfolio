import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, readdir, readFile, rename, stat, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { dirname, join, posix } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'

const execute = promisify(execFile)
const variants = [['thumb', 360, 74], ['preview', 1024, 80], ['full', 2048, 85]]
const images = /\.(jpe?g|png|webp|avif)$/i
const folders = {
  photos: images,
  'media/photography': images,
  'media/images': images,
  'media/videos': /\.(mov|mp4|webm|mkv|avi|m4v)$/i,
  'media/audio': /\.(wav|flac|mp3|m4a|aac|ogg|opus)$/i,
}

function missing(error) {
  if (error.code !== 'ENOENT') throw error
}

async function* files(folder, pattern) {
  const entries = await readdir(folder, { withFileTypes: true }).catch(missing)
  for (const entry of entries ?? []) {
    if (entry.name.startsWith('.') || /^my-character-ref\./i.test(entry.name)) continue
    const file = posix.join(folder, entry.name)
    if (entry.isDirectory()) yield* files(file, pattern)
    else if (entry.isFile() && pattern.test(file)) yield file
    else console.warn('Unsupported file:', file)
  }
}

async function hash(file) {
  const digest = createHash('sha256')
  for await (const chunk of createReadStream(file)) digest.update(chunk)
  return digest.digest('hex')
}

async function load(path) {
  return JSON.parse(await readFile(path, 'utf8').catch(missing) ?? '{}')
}

async function exists(path) {
  return (await stat(path).catch(missing))?.size > 0
}

// Publish only after the encoder succeeds. Keep partial files outside public/.
async function publish(path, encode) {
  await mkdir(dirname(path), { recursive: true })
  const temp = await mkdtemp('media/.work-')
  try {
    const output = join(temp, posix.basename(path))
    const result = await encode(output)
    await rename(output, path)
    return result
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

async function transcode(input, output, options) {
  const binary = process.env.FFMPEG_PATH || (await import('@ffmpeg-installer/ffmpeg')).default.path
  await execute(binary, ['-nostdin', '-v', 'error', '-i', input, '-map_metadata', '-1',
    '-map_chapters', '-1', ...options, output], { windowsHide: true })
  if (!await exists(output)) throw new Error('Empty output for ' + input)
}

const sizesPath = 'src/data/photoSizes.json'
const mediaPath = 'src/data/media-manifest.json'
const sizes = await load(sizesPath)
const manifest = await load(mediaPath)
let processed = 0
let skipped = 0

async function processFile(file, kind) {
  const digest = await hash(file)
  let changed = false
  async function ensure(path, encode) {
    if (await exists(path)) return
    changed = true
    await publish(path, encode)
  }

  if (file === 'photos/main-profile-pic.png') {
    const path = 'public/images/main-profile-pic.webp'
    if (!await exists(path) || (await stat(file)).mtimeMs > (await stat(path)).mtimeMs) {
      await publish(path, out => sharp(file).autoOrient().resize(1024, 1024).webp({ quality: 88 }).toFile(out))
      changed = true
    }
  } else if (kind === 'photos' || kind === 'photography') {
    const id = digest.slice(0, 12)
    const dimensions = []
    for (const [label, edge, quality] of variants) {
      const path = 'public/photography/' + id + '-' + label + '.webp'
      await ensure(path, out => sharp(file).autoOrient()
        .resize(edge, edge, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality }).toFile(out))
      const { width, height } = await sharp(path).metadata()
      dimensions.push([width, height])
    }
    sizes[id] = dimensions
    if (changed) console.log(file, '→ gallery ID', id)
  } else {
    const key = file.slice('media/'.length)
    const base = '/media/' + kind + '/' + digest.slice(0, 24)
    const src = base + ({ images: '.webp', videos: '.mp4', audio: '.m4a' })[kind]
    const asset = { src }
    if (kind === 'images') {
      await ensure('public' + src, out => sharp(file).autoOrient()
        .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 84 }).toFile(out))
      const { width, height } = await sharp('public' + src).metadata()
      Object.assign(asset, { width, height })
    } else if (kind === 'videos') {
      await ensure('public' + src, out => transcode(file, out, [
        '-map', '0:v:0', '-map', '0:a:0?', '-vf',
        "scale=w='max(2,trunc(iw/max(1,max(iw,ih)/1920)/2)*2)':h='max(2,trunc(ih/max(1,max(iw,ih)/1920)/2)*2)'",
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23',
        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
      ]))
      asset.poster = base + '.webp'
      await ensure('public' + asset.poster, out => transcode('public' + src, out,
        ['-frames:v', '1', '-an', '-c:v', 'libwebp', '-quality', '80']))
    } else {
      await ensure('public' + src, out => transcode(file, out,
        ['-map', '0:a:0', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart']))
    }
    if (manifest[key]?.src !== src || changed) console.log(key, '→', src)
    manifest[key] = asset
  }
  if (changed) processed++
  else skipped++
}

await mkdir('media', { recursive: true })
for (const [folder, pattern] of Object.entries(folders)) {
  const kind = posix.basename(folder)
  if (process.argv.includes('--photos') && !['photos', 'photography'].includes(kind)) continue
  await mkdir(folder, { recursive: true })
  for await (const file of files(folder, pattern)) await processFile(file, kind)
}

async function save(path, content) {
  if (await readFile(path, 'utf8').catch(missing) !== content)
    await publish(path, out => writeFile(out, content))
}
await save(sizesPath, JSON.stringify(sizes).replaceAll(']],', ']],\n') + '\n')
if (!process.argv.includes('--photos')) await save(mediaPath, JSON.stringify(manifest, null, 2) + '\n')
console.log('Optimized:', processed, 'Skipped:', skipped)
