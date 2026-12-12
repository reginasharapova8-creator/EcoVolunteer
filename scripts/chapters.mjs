import { chromium } from 'playwright'
import sharp from 'sharp'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.log(e.message))
  await page.goto(process.env.BASE || 'http://127.0.0.1:3000')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height, targets] of [
    [1440, 900, ['top', 'about', 'why', 'initiatives', 'help', 'join']],
    [375, 812, ['top', 'about', 'join']],
  ]) {
    await page.setViewportSize({ width, height })
    for (const id of targets) {
      await page
        .locator('#' + id)
        .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
      await page.waitForTimeout(700)
      const name = id + width
      const shot = await page.screenshot({ path: 'docs/' + name + '.png' })
      await sharp(shot)
        .resize(Math.min(width, 900))
        .png()
        .toFile('.render/' + name + '.png')
    }
  }
} finally {
  await b.close()
}
