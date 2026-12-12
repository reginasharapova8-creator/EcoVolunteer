import { z } from 'zod'
import { parsePhoneNumberFromString } from 'libphonenumber-js/min'
export const channels = {
  telegram: 'Telegram',
  phone: 'Телефон',
  email: 'Email',
}
export type Method = keyof typeof channels
const basic = z
  .string()
  .trim()
  .max(254)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u)
export const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[^\p{Cc}\p{Cf}]+$/u),
    contactType: z.enum(['telegram', 'phone', 'email']),
    contact: basic,
    consent: z.literal(true),
    requestId: z.uuid(),
    website: z.literal('').optional(),
  })
  .strict()
  .transform((v, ctx) => {
    let c = v.contact
    if (v.contactType === 'telegram') {
      if (!/^@?[a-z][a-z0-9_]{4,31}$/i.test(c)) c = ''
      else c = '@' + c.replace(/^@/, '')
    } else if (v.contactType === 'phone') {
      const phone = /^\+[0-9 ().-]{6,30}$/.test(c)
        ? parsePhoneNumberFromString(c)
        : undefined
      c = phone?.isValid() ? phone.number : ''
    } else if (!z.email().safeParse(c).success) c = ''
    if (!c)
      ctx.addIssue({
        code: 'custom',
        path: ['contact'],
        message: 'Некорректный контакт',
      })
    return { ...v, contact: c }
  })
