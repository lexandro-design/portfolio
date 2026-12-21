import type { Locale } from '@/i18n/config'

/** Счётные слова сайта: 1 кейс, 2 кейса, 5 кейсов. Ключ — форма, которая стоит в словаре */
const FORMS: Record<string, [string, string]> = {
  кейсов: ['кейс', 'кейса'],
  страниц: ['страница', 'страницы'],
  сценариев: ['сценарий', 'сценария'],
}

/** Согласует первое слово подписи с числом. Кейсы прибавляются, поэтому форму считает код, а не словарь */
export function agree(locale: Locale, n: number, label: string) {
  if (locale !== 'ru') return label
  const [word, ...rest] = label.split(' ')
  const forms = FORMS[word]
  if (!forms) return label
  const tens = n % 100
  const ones = n % 10
  if (tens > 10 && tens < 20) return label
  const form = ones === 1 ? forms[0] : ones > 1 && ones < 5 ? forms[1] : word
  return [form, ...rest].join(' ')
}
