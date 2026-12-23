import Link from 'next/link'
import { localePath, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'

/** Адрес /cases/ сам по себе: каталог живёт блоком на главной, ведём туда */
export function ToWorks({ locale }: { locale: Locale }) {
  return (
    <div className="container">
      {/* Относительный адрес: работает и под basePath, и на любом языке */}
      <meta httpEquiv="refresh" content="0; url=../#works" />
      <p>
        <Link href={localePath(locale, '/#works')}>{getDict(locale).case.back}</Link>
      </p>
    </div>
  )
}
