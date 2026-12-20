import Link from 'next/link'
import type { CSSProperties } from 'react'
import { AI_SLUG, aiColor, aiUi, getAi, hasAi, type AiId } from '@/content/ai'
import { localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Reveal } from '@/components/ui/Reveal'
import styles from './AiTeaser.module.css'

/**
 * Вход в раздел «ИИ-кейсы» на главной под кейсами: заголовок ведёт на обзор /ai/,
 * каждая из четырёх строк — сразу на страницу своего кейса
 */
export function AiTeaser({ locale }: { locale: Locale }) {
  if (!hasAi(locale)) return null
  const t = aiUi(locale)
  const d = getAi(locale)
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
      <ol className={styles.list}>
        {d.index.map((c) => (
          <li key={c.id} style={{ '--case-color': aiColor(c.id) } as CSSProperties} data-case="">
            <Link href={localePath(locale, `/cases/${AI_SLUG[c.id]}/`)} className={styles.item}>
              <span className={styles.n}>{c.n}</span>
              <span className={styles.name}>{t.cards[c.id as AiId].name}</span>
              <b className={styles.v}>{t.cards[c.id as AiId].figs[0].v}</b>
              <span className={styles.l}>{t.cards[c.id as AiId].figs[0].l}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
