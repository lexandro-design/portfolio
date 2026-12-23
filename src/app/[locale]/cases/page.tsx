import { notFound } from 'next/navigation'
import { ToWorks } from '@/components/layout/ToWorks'
import { isLocale, PREFIXED } from '@/i18n/config'

type Props = { params: Promise<{ locale: string }> }

export const dynamicParams = false
export const metadata = { robots: { index: false } }

export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <ToWorks locale={locale} />
}
