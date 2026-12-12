import { test } from 'node:test'
import assert from 'node:assert/strict'
import { submit, type Gate } from '../lib/submit'
const origin = 'http://localhost:3000',
  chat = '101'
const ids = new Set<string>()
const gate: Gate = async (id) => {
  if (ids.has(id)) return 'duplicate'
  ids.add(id)
  return 'ok'
}
const config = { origin, chat, token: 'test', gate }
const body = () => ({
  name: 'Тест',
  contactType: 'telegram',
  contact: 'example_user',
  consent: true,
  requestId: crypto.randomUUID(),
})
const req = (data: object, url = origin) =>
  new Request(origin, {
    method: 'POST',
    headers: { origin: url, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
for (const [contactType, contact, expected] of [
  ['telegram', 'example_user', '@example_user'],
  ['phone', '+1 202 555 0123', '+12025550123'],
  ['email', 'test@example.org', 'test@example.org'],
]) {
  test(contactType, async () => {
    let calls = 0
    const response = await submit(
      req({ ...body(), contactType, contact }),
      config,
      async (url, init) => {
        calls++
        const message = JSON.parse(String(init?.body))
        assert.equal(message.chat_id, chat)
        assert.ok(message.text.includes('Контакт: ' + expected))
        assert.equal(message.parse_mode, undefined)
        assert.ok(String(url).endsWith('/sendMessage'))
        return Response.json({ ok: true })
      },
    )
    assert.equal(response.status, 200)
    assert.equal(calls, 1)
  })
}
test('validation and origin', async () => {
  for (const invalid of [
    { consent: false },
    { name: 'а' },
    { name: 'И\nя' },
    { contact: '@?' },
    { contactType: 'phone', contact: '123' },
    { contactType: 'email', contact: 'bad' },
    { requestId: 'oops' },
    { website: 'spam' },
    { extra: 1 },
    { name: 'x'.repeat(5000) },
  ])
    assert.equal(
      (await submit(req({ ...body(), ...invalid }), { origin })).status,
      400,
    )
  assert.equal(
    (await submit(req(body(), 'https://example.org'), config)).status,
    400,
  )
})
test('no configuration, invalid chat, limiter', async () => {
  assert.equal((await submit(req(body()), { origin })).status, 503)
  assert.equal(
    (await submit(req(body()), { ...config, chat: '-101' })).status,
    503,
  )
  assert.equal(
    (await submit(req(body()), { ...config, gate: async () => 'limit' }))
      .status,
    429,
  )
  assert.equal(
    (
      await submit(req(body()), {
        ...config,
        gate: async () => {
          throw Error()
        },
      })
    ).status,
    503,
  )
})
test('Telegram HTTP and application errors, unavailable network and timeout', async () => {
  for (const status of [401, 429, 500, 200, 0, -1]) {
    const response = await submit(req(body()), config, async () => {
      if (!status) throw new Error('network')
      if (status === -1) throw new DOMException('timeout', 'TimeoutError')
      return Response.json({ ok: false }, { status })
    })
    assert.equal(response.status, status === 429 ? 429 : 502)
  }
})
test('double click and uncertain delivery', async () => {
  const data = body()
  let n = 0
  const call = () =>
    submit(req(data), config, async () => {
      n++
      throw Error()
    })
  assert.deepEqual(
    (await Promise.all([call(), call()])).map((r) => r.status).sort(),
    [409, 502],
  )
  assert.equal(n, 1)
})

test('contrast of text on the lightest base surface and CTA', () => {
  function luminance(hex: string) {
    const rgb = hex
      .match(/../g)!
      .map((s) => parseInt(s, 16) / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
  }
  for (const tone of ['f1f0e8', 'b6c3d0', 'a5d6be', 'ffb4a9']) {
    assert.ok((luminance(tone) + 0.05) / (luminance('0e1926') + 0.05) > 4.5)
  }
  assert.ok((luminance('a5d6be') + 0.05) / (luminance('08101b') + 0.05) > 4.5)
})

import { loopbackGate } from '../lib/local-gate'
test('local gate rejects duplicate IDs and limits one process only on loopback', async () => {
  assert.equal(loopbackGate('https://example.org', false), undefined)
  assert.equal(loopbackGate(origin, true), undefined)
  const allow = loopbackGate('http://127.0.0.1:3000', false)!
  assert.equal(await allow('one'), 'ok')
  assert.equal(await allow('one'), 'duplicate')
  for (let i = 1; i < 20; i++) assert.equal(await allow(String(i)), 'ok')
  assert.equal(await allow('last'), 'limit')
})
test('public demo accepts only fixed sample values, once per method', async () => {
  const demo = { ...config, demo: true }
  const send = async () => Response.json({ ok: true })
  assert.equal((await submit(req(body()), demo, send)).status, 400)
  const sample = { ...body(), name: 'Тест REBIRTH — не связываться' }
  assert.equal(
    (await submit(req({ ...sample, contact: '@other_test' }), demo, send))
      .status,
    400,
  )
  assert.equal((await submit(req(sample), demo, send)).status, 200)
  assert.equal(
    (
      await submit(
        req({ ...sample, requestId: crypto.randomUUID() }),
        demo,
        send,
      )
    ).status,
    409,
  )
})
