import { chromium } from 'playwright'
import sharp from 'sharp'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  p.on('pageerror', (e) => console.log(e.message))
  await p.goto(process.env.BASE || 'http://127.0.0.1:3000')
  for (const [width, height] of [
    [1440, 900],
    [375, 812],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(450)
    async function shot(name) {
      const buf = await p.screenshot({ path: 'docs/' + name + '.png' })
      await sharp(buf)
        .resize(Math.min(width, 900))
        .png()
        .toFile('.render/' + name + '.png')
    }
    await shot('screen' + width)
    if (width === 1440) {
      await p.locator('.scene').hover()
      await p.waitForTimeout(800)
      await shot('reveal')
      await p.mouse.move(0, 0)
    }
  }
} finally {
  await b.close()
}
