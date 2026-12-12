import { request } from 'node:https'

// Keep the Bot API URL out of Next.js fetch diagnostics. Return only delivery status.
export function telegramTransport(chat: string): typeof fetch {
  return async (url, options) =>
    new Promise<Response>((resolve, reject) => {
      const fail = () => reject(new Error('Telegram unavailable'))
      const req = request(
        String(url),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: options?.signal ?? undefined,
        },
        (res) => {
          const status = res.statusCode
          if (status !== 200) {
            res.resume()
            resolve(
              Response.json(
                { ok: false },
                { status: status === 429 ? 429 : 502 },
              ),
            )
            return
          }
          let text = ''
          res.setEncoding('utf8')
          res.on('data', (chunk) => {
            text += chunk
            if (text.length > 65536) res.destroy()
          })
          res.on('error', fail)
          res.on('end', () => {
            try {
              const data = JSON.parse(text)
              const target = data.result?.chat
              const confirmed =
                data.ok === true &&
                target?.type === 'private' &&
                String(target.id) === chat &&
                Number.isInteger(data.result?.message_id)
              resolve(
                Response.json({ ok: confirmed, error_code: data.error_code }),
              )
            } catch {
              fail()
            }
          })
        },
      )
      req.on('error', fail)
      req.end(String(options?.body))
    })
}
