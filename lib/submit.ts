import { samples, sampleName } from './sample'
import { channels } from './channels'
import { schema } from './input'
export type Gate = (id: string) => Promise<'ok' | 'duplicate' | 'limit'>
type Settings = {
  origin: string
  token?: string
  chat?: string
  gate?: Gate
  demo?: boolean
}
const reply = (status: number) =>
  Response.json(
    { ok: status === 200 },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
const max = 4096
async function read(req: Request) {
  if (!req.body || Number(req.headers.get('content-length')) > max)
    throw Error()
  const stream = req.body.getReader(),
    decoder = new TextDecoder('utf-8', { fatal: true })
  let text = '',
    size = 0
  for (;;) {
    const { value, done } = await stream.read()
    if (done) break
    size += value.length
    if (size > max) {
      void stream.cancel()
      throw Error()
    }
    text += decoder.decode(value, { stream: true })
  }
  return JSON.parse(text + decoder.decode())
}
export async function submit(
  req: Request,
  config: Settings,
  send: typeof fetch = fetch,
) {
  const { origin, token, chat, gate } = config
  if (!origin) return reply(503)
  if (
    req.headers.get('origin') !== origin ||
    !/^application\/json(?:;|$)/i.test(req.headers.get('content-type') || '')
  )
    return reply(400)
  let body
  try {
    body = schema.safeParse(await read(req))
  } catch {
    return reply(400)
  }
  if (!body.success) return reply(400)
  if (
    config.demo &&
    (body.data.name !== sampleName ||
      body.data.contact !== samples[body.data.contactType])
  )
    return reply(400)
  if (
    !token ||
    !chat ||
    !/^\d{1,16}$/.test(chat) ||
    chat.startsWith('0') ||
    !gate
  )
    return reply(503)
  const { requestId, name, contactType, contact } = body.data
  try {
    const allowed = await gate(config.demo ? 'demo:' + contactType : requestId)
    if (allowed !== 'ok') return reply(allowed === 'limit' ? 429 : 409)
  } catch {
    return reply(503)
  }
  const text = [
    config.demo ? '🌱 REBIRTH — проверка связи' : '🌱 REBIRTH — новая заявка',
    'ID: ' + requestId,
    'Имя: ' + name,
    'Способ связи: ' + channels[contactType],
    'Контакт: ' + contact,
    'Согласие: получено',
    'Дата: ' + new Date().toISOString(),
  ].join('\n')
  try {
    const result = await send(
      'https://api.telegram.org/bot' + token + '/sendMessage',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chat,
          text,
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(7500),
        redirect: 'error',
        cache: 'no-store',
      },
    )
    if (result.status === 429) return reply(429)
    if (!result.ok) return reply(502)
    const data = await result.json()
    return reply(data.ok === true ? 200 : data.error_code === 429 ? 429 : 502)
  } catch {
    return reply(502)
  }
}
