'use client'
import { useRef, useState, useLayoutEffect } from 'react'
import { channels, type Method } from '../lib/channels'
import { sampleName, samples } from '../lib/sample'
import { Icon } from './ui'
import Celebration from './Celebration'
const hints = {
  telegram: 'Имя пользователя из 5–32 символов, с @ или без него.',
  phone: 'Начни с + и кода страны. Можно добавить пробелы и скобки.',
  email: 'Укажи адрес электронной почты.',
}
const labels = {
  telegram: 'Имя в Telegram',
  phone: 'Номер телефона',
  email: 'Электронная почта',
}
export default function Volunteer({
  live,
  demo,
}: {
  live: boolean
  demo: boolean
}) {
  // Prevent a native form post before React has attached its JSON handler.
  const [ready, enable] = useState(false)
  useLayoutEffect(() => {
    // The initial HTML keeps this fieldset disabled until submit is handled.
    const tick = requestAnimationFrame(() => enable(true))
    return () => cancelAnimationFrame(tick)
  }, [])
  const [mode, change] = useState<Method>('telegram'),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(''),
    [receiptHeight, setReceiptHeight] = useState(0)
  const sent = receiptHeight > 0
  const id = useRef(''),
    lock = useRef(false)
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (lock.current) return
    const form = e.currentTarget,
      values = new FormData(form)
    if (!crypto.randomUUID) {
      setStatus('Для отправки открой сайт по HTTPS.')
      return
    }
    id.current ||= crypto.randomUUID()
    lock.current = true
    setBusy(true)
    try {
      const { schema } = await import('../lib/input')
      const result = schema.safeParse({
        ...Object.fromEntries(values),
        consent: values.has('consent'),
        requestId: id.current,
      })
      setStatus('')
      if (!result.success) {
        const messages: Record<string, string> = {
          name: 'Введи имя от 2 до 80 символов.',
          contact: 'Проверь формат. ' + hints[mode],
          consent: 'Подтверди согласие на обработку данных.',
        }
        const issues: Record<string, string> = {}
        for (const err of result.error.issues) {
          const key = String(err.path[0])
          issues[key] = messages[key] || 'Проверь данные.'
        }
        setErrors(issues)
        requestAnimationFrame(() =>
          form
            .querySelector<HTMLInputElement>(
              '[name="' + Object.keys(issues)[0] + '"]',
            )
            ?.focus(),
        )
        return
      }
      setErrors({})
      const resp = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
        signal: AbortSignal.timeout(14000),
      })
      const data = await resp.json()
      if (resp.ok && data.ok === true) {
        setReceiptHeight(Math.max(1, form.offsetHeight))
      } else if (resp.status === 429)
        setStatus('Слишком много попыток. Повтори позже.')
      else if (resp.status === 409)
        setStatus(
          demo
            ? 'Такой пример уже отправляли. Повтори через 10 минут.'
            : 'Эта заявка уже обрабатывалась. Доставка не подтверждена. Подожди 10 минут перед повтором.',
        )
      else if (resp.status === 400)
        setStatus('Проверь данные и попробуй ещё раз.')
      else
        setStatus(
          'Доставка не подтверждена. Данные остались в форме. Попробуй позже.',
        )
    } catch {
      setStatus(
        'Нет подтверждения доставки. Проверь соединение и попробуй позже.',
      )
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <form
      method="post"
      action="/api/volunteer"
      onSubmit={submit}
      noValidate
      onChange={() => {
        id.current = ''
        setErrors({})
        setStatus('')
      }}
    >
      {!sent && (
        <fieldset disabled={!ready || busy}>
          {!live && (
            <p className="notice">
              {demo
                ? 'Демонстрация формы. В Telegram отправится только пример с вымышленными данными.'
                : 'Тестовый режим. Используй только вымышленные данные.'}
            </p>
          )}
          <noscript>Включите JavaScript для отправки заявки.</noscript>
          <label htmlFor="name">Имя</label>
          <input
            id="name"
            name="name"
            readOnly={demo}
            defaultValue={demo ? sampleName : undefined}
            autoComplete={demo ? 'off' : 'given-name'}
            required
            maxLength={80}
            placeholder="Как к тебе обращаться?"
            aria-invalid={!!errors.name}
            aria-describedby="err-name"
          />
          <small id="err-name">{errors.name}</small>
          <fieldset className="methods">
            <legend>Способ связи</legend>
            {(Object.keys(channels) as Method[]).map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="contactType"
                  value={key}
                  checked={mode === key}
                  onChange={() => change(key)}
                />
                {channels[key]}
              </label>
            ))}
          </fieldset>
          <label htmlFor="contact">{labels[mode]}</label>
          <input
            key={mode}
            readOnly={demo}
            defaultValue={demo ? samples[mode] : undefined}
            name="contact"
            id="contact"
            required
            type={
              mode === 'phone' ? 'tel' : mode === 'email' ? 'email' : 'text'
            }
            maxLength={254}
            autoComplete={
              demo || mode === 'telegram'
                ? 'off'
                : mode === 'phone'
                  ? 'tel'
                  : 'email'
            }
            aria-invalid={!!errors.contact}
            aria-describedby="err-contact hint"
          />
          <p id="hint">{hints[mode]}</p>
          <small id="err-contact">{errors.contact}</small>
          <input hidden name="website" autoComplete="off" tabIndex={-1} />
          <label className="check">
            <input
              type="checkbox"
              required
              name="consent"
              aria-invalid={!!errors.consent}
              aria-describedby="err-consent"
            />
            <span>
              {demo
                ? 'Согласен отправить пример и ознакомился с условиями в'
                : 'Согласен на обработку данных согласно'}{' '}
              <a href="/privacy" target="_blank" rel="noopener">
                политике конфиденциальности
              </a>
            </span>
          </label>
          <small id="err-consent">{errors.consent}</small>
          <button className="cta" type="submit" disabled={busy}>
            {busy
              ? 'Отправляем…'
              : demo
                ? 'Отправить пример'
                : 'Отправить заявку'}
            <Icon name="arrow" />
          </button>
        </fieldset>
      )}
      <div
        role="status"
        aria-atomic="true"
        className={sent ? 'receipt' : 'failure'}
        style={sent ? { minHeight: receiptHeight } : undefined}
      >
        {sent ? <Celebration demo={demo} /> : status}
      </div>
    </form>
  )
}
