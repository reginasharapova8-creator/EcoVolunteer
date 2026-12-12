import { blobGate } from '../../../lib/blob-gate'
import { Redis } from '@upstash/redis'
import { submit, type Gate } from '../../../lib/submit'
import { loopbackGate } from '../../../lib/local-gate'
import { telegramTransport } from '../../../lib/telegram'
import { live, demo, origin } from '../../../lib/site'
export const runtime = 'nodejs'
// One shared budget per coordinator, independent of untrusted forwarding headers.
// Reserve the request ID before sending. A timeout must never trigger an automatic retry.
const local = loopbackGate(origin, live)
const script = `
if redis.call('EXISTS',KEYS[2])==1 then return 'duplicate' end
local n=redis.call('INCR',KEYS[1])
if n==1 then redis.call('EXPIRE',KEYS[1],60) end
if n>20 then return 'limit' end
redis.call('SET',KEYS[2],'1','EX',600)
return 'ok'`
export async function POST(req: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat = process.env.TELEGRAM_CHAT_ID
  const url = process.env.UPSTASH_REDIS_REST_URL,
    secret = process.env.UPSTASH_REDIS_REST_TOKEN
  const gate: Gate | undefined =
    url?.startsWith('https://') && secret
      ? async (id) => {
          const store = new Redis({
            url,
            token: secret,
            retry: false,
            signal: () => AbortSignal.timeout(3000),
          })
          return (await store.eval(
            script,
            ['{rebirth}:minute', '{rebirth}:id:' + id],
            [],
          )) as Awaited<ReturnType<Gate>>
        }
      : !url && !secret
        ? process.env.BLOB_READ_WRITE_TOKEN
          ? blobGate
          : local
        : undefined
  return submit(
    req,
    { token, chat, origin, gate, demo },
    telegramTransport(chat ?? ''),
  )
}
