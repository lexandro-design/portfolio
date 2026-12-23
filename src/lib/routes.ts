import type { Metadata } from 'next'
import { getCase, getCases } from '@/content/cases-i18n'
import type { Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { AI_LOCALES, aiUi, linkOnly } from '@/content/ai'
import { localePath } from '@/i18n/config'
import { absolute, pageMeta } from './meta'

/** Метаданные главной и кейса — общие для русских страниц и страниц под /en, /zh, /ja */
export function homeMeta(locale: Locale): Metadata {
  const t = getDict(locale)
  return {
    ...pageMeta({
      locale,
      path: '/',
      title: t.meta.title,
      description: t.meta.description,
      image: `/og/home${locale === 'ru' ? '' : `-${locale}`}.png`,
    }),
    title: { absolute: t.meta.title },
  }
}

/** Описание для выдачи: до 165 знаков, по границе предложения или слова */
function clip(text: string, max = 165) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('。'))
  if (end > max * 0.6) return cut.slice(0, end + 1)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).replace(/[,;:]$/, '')}…`
}

/** Превью ссылки на кейс: русское и английское, zh и ja берут английское */
export const ogCase = (locale: Locale, slug: string) => `/og/${locale === 'ru' ? '' : 'en/'}${slug}.jpg`

export function caseMeta(locale: Locale, slug: string): Metadata {
  const item = getCase(locale, slug)
  if (!item) return {}
  // Выдача режет заголовок около 60 знаков: длинному оставляем название и суть, имя есть в og:site_name
  const full = `${item.title} · ${item.tagline} · ${getDict(locale).meta.caseTitle}`
  const title = full.length > 65 ? `${item.title} · ${item.tagline}` : full
  return {
    ...pageMeta({
      locale,
      path: `/cases/${slug}/`,
      title,
      description: clip(item.lead),
      image: ogCase(locale, slug),
    }),
    title: { absolute: title },
    ...(linkOnly(slug) ? { robots: { index: false } } : {}),
  }
}

export const caseSlugs = () => getCases('ru').map((c) => ({ slug: c.slug }))

/** Страница «ИИ-кейсы» по прямой ссылке, в поиск не идёт: только русский и английский, ссылки на другие языки не даём */
export function aiMeta(locale: Locale): Metadata {
  const t = aiUi(locale)
  const meta = pageMeta({ locale, path: '/ai/', title: t.meta.title, description: t.meta.description, image: locale === 'ru' ? '/og/ai.png' : '/og/ai-en.png' })
  return {
    ...meta,
    title: { absolute: t.meta.title },
    robots: { index: false },
    alternates: {
      canonical: absolute(localePath(locale, '/ai/')),
      languages: {
        ...Object.fromEntries(AI_LOCALES.map((l) => [l, absolute(localePath(l, '/ai/'))])),
        'x-default': absolute('/ai/'),
      },
    },
  }
}
