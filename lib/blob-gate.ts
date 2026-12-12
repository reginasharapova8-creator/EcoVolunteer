import { createHash } from 'node:crypto'
import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import type { Gate } from './submit'

type Entry = { key: string; time: number }
export function reserve(entries: Entry[], id: string, now: number) {
  const key = createHash('sha256').update(id).digest('hex')
  const recent = entries.filter((e) => e.time > now - 600000)
  if (recent.some((e) => e.key === key)) return 'duplicate'
  if (recent.filter((e) => e.time > now - 60000).length >= 20) return 'limit'
  return recent.concat({ key, time: now })
}

// One private object shared by all instances. Never send after a lost write race.
export const blobGate: Gate = async (id) => {
  const path = 'limits/volunteer-v1.json'
  const abortSignal = AbortSignal.timeout(4500)
  for (let attempt = 0; attempt < 3; attempt++) {
    const previous = await get(path, {
      access: 'private',
      useCache: false,
      abortSignal,
    })
    if (previous && previous.statusCode !== 200) throw Error()
    const entries: Entry[] = previous
      ? await new Response(previous.stream).json()
      : []
    const next = reserve(entries, id, Date.now())
    if (typeof next === 'string') return next
    try {
      await put(path, JSON.stringify(next), {
        access: 'private',
        abortSignal,
        addRandomSuffix: false,
        allowOverwrite: !!previous,
        ifMatch: previous?.blob.etag,
        contentType: 'application/json',
      })
      return 'ok'
    } catch (error) {
      if (previous && !(error instanceof BlobPreconditionFailedError))
        throw error
    }
  }
  throw Error()
}
