import type { Gate } from './submit'

// Single-process testing only. Published deployments always use distributed limits.
export function loopbackGate(
  origin: string,
  published: boolean,
): Gate | undefined {
  if (published || !/^http:\/\/(?:127\.0\.0\.1|localhost):3000$/.test(origin))
    return
  const ids = new Map<string, number>()
  let count = 0,
    reset = 0
  return async (id) => {
    const now = Date.now()
    if (now >= reset) {
      reset = now + 60_000
      count = 0
    }
    if ((ids.get(id) ?? 0) > now) return 'duplicate'
    if (count >= 20) return 'limit'
    count++
    const expires = now + 600_000
    ids.set(id, expires)
    setTimeout(() => {
      if (ids.get(id) === expires) ids.delete(id)
    }, 600_000).unref()
    return 'ok'
  }
}
