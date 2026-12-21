import Link from 'next/link'
import { aiUi, hasAi } from '@/content/ai'
import { localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Reveal } from '@/components/ui/Reveal'
import styles from './AiTeaser.module.css'

/**
 * Вход в раздел «ИИ-кейсы» на главной: одна строка под подборкой. Сами четыре проекта
 * здесь не повторяются, они уже стоят в подборке прямо над ней
 */
export function AiTeaser({ locale }: { locale: Locale }) {
  if (!hasAi(locale)) return null
  const t = aiUi(locale)
  const href = localePath(locale, '/ai/')

  return (
    <Reveal className={styles.root}>
      <Link href={href} className={styles.head}>
        <span className={styles.label}>{t.teaser.label}</span>
        <span className={styles.title}>{t.teaser.title}</span>
        <span className={styles.text}>{t.teaser.text}</span>
        <span className={styles.cta}>
          {t.teaser.go}
          <Arrow />
        </span>
      </Link>
    </Reveal>
  )
}
