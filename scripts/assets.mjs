import sharp from 'sharp'
import { copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
for (const [kind, file] of [
  ['dry', 'wide'],
  ['green', 'bloom'],
]) {
  const { data, info } = await sharp('night-island-' + file + '.png')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  // Only remove near-black pixels connected to the outer edge.
  const q = [0],
    alpha = Buffer.alloc(w * h, 255)
  alpha[0] = 0
  for (let k = 0; k < q.length; k++) {
    const i = q[k]
    for (const j of [i - 1, i + 1, i - w, i + w]) {
      if (!alpha[j]) continue
      const v = Math.max(data[j * 3], data[j * 3 + 1], data[j * 3 + 2])
      if (v <= 14) {
        alpha[j] = 0
        q.push(j)
      } else if (v < 22) alpha[j] = Math.round((255 * (v - 14)) / 8)
    }
  }
  const raw = { width: w, height: h, channels: 1 }
  if (kind === 'green') {
    await sharp({
      create: { width: w, height: h, channels: 3, background: '#fff' },
    })
      .joinChannel(alpha, { raw })
      .png({ palette: true })
      .toFile('public/shape.png')
  }
  for (const size of [780, 1561]) {
    await sharp(
      await sharp(data, { raw: { ...raw, channels: 3 } })
        .joinChannel(alpha, { raw })
        .png()
        .toBuffer(),
    )
      .resize(size)
      .webp({ quality: 90 })
      .toFile('public/' + kind + size + '.webp')
  }
}
for (const family of ['manrope', 'cormorant-garamond']) {
  const dir = 'node_modules/@fontsource-variable/' + family + '/'
  copyFileSync(dir + 'LICENSE', 'public/' + family + '-LICENSE.txt')
  for (const lang of ['cyrillic', 'latin'])
    for (const style of family === 'manrope'
      ? ['normal']
      : ['normal', 'italic']) {
      const font = family + '-' + lang + '-wght-' + style + '.woff2'
      copyFileSync(dir + 'files/' + font, 'public/' + font)
    }
}
const ff = process.env.FFMPEG || 'ffmpeg'
execFileSync(ff, [
  '-loglevel',
  'error',
  '-y',
  '-i',
  'island-living.mp4',
  '-vf',
  'scale=1248:806',
  '-an',
  '-vcodec',
  'libx264',
  '-preset',
  'medium',
  '-crf',
  '20',
  '-movflags',
  '+faststart',
  'public/life.mp4',
])

await sharp('night-island-bloom.png')
  .extract({ left: 0, top: 161, width: 1561, height: 820 })
  .resize(1200, 630)
  .jpeg({ quality: 90 })
  .toFile('public/rebirth.jpg')
