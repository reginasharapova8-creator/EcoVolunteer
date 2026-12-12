import { test, expect } from '@playwright/test'
test('local reveal, video, recovery, keyboard, reduced motion', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.locator('script[src^="/rebirth-runtime/landing-client-"]'),
  ).toHaveCount(1)
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some((entry) =>
          /life\.mp4|green\d+\.webp|shape\.png|\/input-[^/]+\.js/.test(
            entry.name,
          ),
        ),
    ),
  ).toBe(false)
  const scene = page.locator('.scene'),
    green = scene.locator('.living')
  await expect(green).toHaveCSS('opacity', '0')
  await expect(scene.locator('video')).not.toHaveAttribute('src', /life\.mp4/)
  await scene.hover()
  await expect(green).toHaveCSS('opacity', '1')
  await expect
    .poll(() =>
      scene
        .locator('video')
        .evaluate((v) => (v as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0)
  const rect = (await scene.boundingBox())!
  await page.mouse.move(rect.x + 0.22 * rect.width, rect.y + 0.42 * rect.height)
  await expect
    .poll(() =>
      scene.evaluate((el) => parseFloat(el.style.getPropertyValue('--x'))),
    )
    .toBeLessThan(rect.width * 0.26)
  expect(
    await green.evaluate((el) => getComputedStyle(el).maskImage),
  ).toContain('radial-gradient')
  await page.mouse.move(2, 2)
  await expect(green).toHaveCSS('opacity', '0')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await scene.hover()
  await expect(green).toHaveCSS('opacity', '0')
  await scene.focus()
  await page.keyboard.press('Space')
  await expect(green).toHaveCSS('opacity', '1')
  await expect(green).toHaveCSS('mask-image', 'none')
  await expect
    .poll(() =>
      scene.locator('video').evaluate((v) => (v as HTMLVideoElement).paused),
    )
    .toBe(true)
})
test('layout, anchors, zoom, menu, policy and 404', async ({ page }, info) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [360, 390, 768, 851, 1024, 1051, 1280, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width)
    if (width === 1440 && info.project.name === 'chrome') {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForTimeout(300)
      await page.screenshot({ path: 'docs/site.png', fullPage: true })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
  }
  await page.setViewportSize({ width: 360, height: 800 })
  await page.locator('.menu').click()
  await expect(page.locator('.menu')).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(page.locator('.menu')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.menu')).toBeFocused()
  await page.locator('.menu').click()
  await page.locator('nav a[href="/#help"]').click()
  await expect(page).toHaveURL(/#help$/)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360)
  await page.goto('/privacy')
  await expect(page.locator('h1')).toContainText('Политика')
  expect((await page.goto('/missing'))?.status()).toBe(404)
})
test('touch, release, and scrolling', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  })
  await page.goto('http://127.0.0.1:3102/')
  const s = page.locator('.scene')
  const r = (await s.boundingBox())!
  const c = await page.context().newCDPSession(page)
  const start = { x: 180, y: r.y + r.height * 0.43 }
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [start],
  })
  await expect(s).toHaveClass(/revealing/)
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(s).not.toHaveClass(/revealing/)
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [start],
  })
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ ...start, y: start.y - 160 }],
  })
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await page.close()
})
test('form errors, clearing, double submit, failure, confirmed success', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#join')
  let calls = 0
  await page.route('**/api/volunteer', async (route) => {
    calls++
    const data = route.request().postDataJSON()
    expect(data.contact).toBe('test@example.org')
    await new Promise((r) => setTimeout(r, 200))
    await route.fulfill({
      status: calls === 1 ? 502 : 200,
      json: { ok: calls > 1 },
    })
  })
  const btn = page.locator('form button')
  await btn.click()
  await expect(page.locator('#err-consent')).not.toBeEmpty()
  await page.locator('#name').fill('Тест')
  await page.locator('#contact').fill('@example_user')
  await page.getByLabel('Email', { exact: true }).check()
  await expect(page.locator('#contact')).toHaveValue('')
  await page.locator('#contact').fill('test@example.org')
  await page.getByRole('checkbox').check()
  await btn.dblclick()
  await expect(page.getByRole('status')).toContainText('не подтверждена')
  await expect(page.locator('.receipt')).toHaveCount(0)
  expect(calls).toBe(1)
  await expect(page.locator('#contact')).toHaveValue('test@example.org')
  await btn.click()
  await expect(page.getByRole('status')).toContainText('Заявка отправлена')
  await expect(page.locator('.receipt')).toBeVisible()
  await expect(page.locator('.receipt > div')).toHaveCSS('position', 'relative')
  expect(
    await page
      .locator('.receipt')
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0)
})
test('test instance SEO and missing config', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(
    'Disallow: /',
  )
  expect((await request.get('/sitemap.xml')).ok()).toBeTruthy()
  const res = await request.post('/api/volunteer', { data: {} })
  expect([400, 503]).toContain(res.status())
})

test('all three methods send a single normalized contact to the endpoint', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let sent: Record<string, string> = {}
  await page.route('**/api/volunteer', async (r) => {
    sent = r.request().postDataJSON()
    await r.fulfill({ status: 503, json: { ok: false } })
  })
  await page.goto('/#join')
  await page.locator('#name').fill('Тест')
  await page.getByRole('checkbox').check()
  for (const [method, input, contact] of [
    ['telegram', 'example_user', '@example_user'],
    ['phone', '+1 202 555 0123', '+12025550123'],
    ['email', 'test@example.org', 'test@example.org'],
  ]) {
    await page.locator('input[value="' + method + '"]').check()
    await page.locator('#contact').fill(input)
    await page.locator('form button').click()
    await expect(page.getByRole('status')).toContainText('не подтверждена')
    expect(sent.contactType).toBe(method)
    expect(sent.contact).toBe(contact)
    expect(Object.keys(sent).sort()).toEqual([
      'consent',
      'contact',
      'contactType',
      'name',
      'requestId',
      'website',
    ])
  }
})
test('continuous animation, clipping, and private configuration', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.scene').hover()
  const video = page.locator('.scene video')
  await expect(video).toHaveClass(/ready/)
  await expect(page.locator('.circle,.show,.window')).toHaveCount(0)
  await expect(page.locator('video')).toHaveCount(1)
  await expect(page.locator('.insect')).toHaveCount(0)
  await page.mouse.move(0, 0)
  await expect
    .poll(() => video.evaluate((el) => (el as HTMLVideoElement).paused))
    .toBe(false)
  await page.locator('.scene').hover({ position: { x: 100, y: 10 } })
  await expect(page.locator('.living')).toHaveCSS('opacity', '0')
  expect(await page.content()).not.toMatch(
    /TELEGRAM_BOT_TOKEN|api\.telegram\.org|UPSTASH_REDIS_REST_TOKEN/,
  )
})

test('butterfly flight, hinged wings, scroll depth and no video crops', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const flight = page.locator('.insect').first()
  await page
    .locator('#about')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await expect
    .poll(() => flight.evaluate((el) => el.style.transform))
    .toContain('translate3d')
  await expect(page.locator('.insect')).toHaveCount(6)
  const pose = await flight.evaluate((el) => el.style.transform)
  const flap = await flight.evaluate((el) =>
    el.style.getPropertyValue('--rear'),
  )
  await expect
    .poll(() => flight.evaluate((el) => el.style.transform))
    .not.toBe(pose)
  await expect
    .poll(() => flight.evaluate((el) => el.style.getPropertyValue('--rear')))
    .not.toBe(flap)
  await expect(page.locator('.insect .pair svg')).toHaveCount(24)
  await expect(page.locator('.chapters video')).toHaveCount(0)
  await expect(page.locator('.flight')).toHaveCSS('pointer-events', 'none')
  await expect
    .poll(() =>
      page
        .locator('.hero')
        .evaluate((el) => Number(el.style.getPropertyValue('--depth'))),
    )
    .toBeGreaterThan(0.5)
})
