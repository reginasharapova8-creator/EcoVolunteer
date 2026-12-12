import { test } from 'node:test'
import assert from 'node:assert/strict'
import { reserve } from '../lib/blob-gate'
test('shared gate stores only digests, drops expired reservations and limits a sliding minute', () => {
  let entries: { key: string; time: number }[] = []
  for (let i = 0; i < 20; i++) {
    const result = reserve(entries, 'request-' + i, 0)
    assert.ok(Array.isArray(result))
    entries = result
  }
  assert.ok(!JSON.stringify(entries).includes('request-'))
  assert.equal(reserve(entries, 'request-1', 100), 'duplicate')
  assert.equal(reserve(entries, 'new', 59999), 'limit')
  assert.ok(Array.isArray(reserve(entries, 'new', 60000)))
  assert.equal(reserve(entries, 'request-1', 599999), 'duplicate')
  const next = reserve(entries, 'request-1', 600000)
  assert.ok(Array.isArray(next) && next.length === 1)
})
