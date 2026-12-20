import { notFound } from 'next/navigation'
import { AiPage } from '@/components/ai/AiPage'
import { AI_LOCALES } from '@/content/ai'
import { isLocale } from '@/i18n/config'
import { aiMeta } from '@/lib/routes'

type Props = { params: Promise<{ locale: string }> }

export const dynamicParams = false

/** Разборы есть только на русском и английском */
export function generateStaticParams() {
  return AI_LOCALES.filter((l) => l !== 'ru').map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return isLocale(locale) ? aiMeta(locale) : {}
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale) || !AI_LOCALES.includes(locale)) notFound()
  return <AiPage locale={locale} />
}
