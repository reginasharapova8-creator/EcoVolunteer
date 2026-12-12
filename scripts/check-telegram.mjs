// Read-only checks. Do not print remote payloads, URLs or error objects.
const token = process.env.TELEGRAM_BOT_TOKEN
const chat = process.env.TELEGRAM_CHAT_ID
if (!/^\d+:[\w-]+$/.test(token || '') || !/^[1-9]\d{0,15}$/.test(chat || '')) {
  console.error('Missing or invalid configuration')
  process.exit(1)
}
async function check(method, body) {
  const res = await fetch(
    'https://api.telegram.org/bot' + token + '/' + method,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    },
  )
  if (!res.ok) {
    console.error(method, res.status)
    process.exit(1)
  }
  const data = await res.json()
  if (data.ok !== true) throw Error()
  return data.result
}
try {
  const bot = await check('getMe', {})
  if (!bot.is_bot) throw Error()
  console.log('Bot accepted')
  const target = await check('getChat', { chat_id: chat })
  if (target.type !== 'private' || String(target.id) !== chat) throw Error()
  console.log('Private chat verified')
} catch (e) {
  console.error(
    'Check failed',
    ['ENOTFOUND', 'ECONNRESET', 'ETIMEDOUT', 'ECONNREFUSED'].includes(
      e.cause?.code,
    )
      ? e.cause.code
      : 'network, timeout or invalid response',
  )
  process.exitCode = 1
}
