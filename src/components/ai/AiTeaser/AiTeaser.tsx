import Link from 'next/link'
import type { CSSProperties } from 'react'
import { AI_SLUG, aiColor, aiUi, getAi, hasAi } from '@/content/ai'
import { localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Reveal } from '@/components/ui/Reveal'
import styles from './AiTeaser.module.css'

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '\u00a0')

/**
 * Вход в раздел «ИИ-кейсы». На главной под кейсами — строка с четырьмя разборами и их главной цифрой;
 * на странице одного из этих кейсов (slug) — короткая ссылка на его разбор с замерами
 */
export function AiTeaser({ locale, slug }: { locale: Locale; slug?: string }) {
  if (!hasAi(locale)) return null
  const t = aiUi(locale)
  const d = getAi(locale)
  const href = localePath(locale, '/ai/')

  if (slug) {
    const id = Object.keys(AI_SLUG).find((k) => AI_SLUG[k] === slug)
    const row = d.index.find((x) => x.id === id)
    if (!id || !row) return null
    const fig = row.figs[0]
    return (
      <div className="container">
        <Reveal>
          <Link href={`${href}#${id}`} className={styles.one}>
            <span className={styles.label}>{t.label}</span>
            <span className={styles.oneText}>{t.caseLink}</span>
            <span className={styles.oneFig}>
              <b>{strip(fig.v)}</b> {strip(fig.l)}
            </span>
            <span className={styles.go}>
              <Arrow />
            </span>
          </Link>
        </Reveal>
      </div>
    )
  }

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
            <Link href={`${href}#${c.id}`} className={styles.item}>
              <span className={styles.n}>{c.n}</span>
              <span className={styles.name}>{strip(c.title)}</span>
              <b className={styles.v}>{strip(c.figs[0].v)}</b>
              <span className={styles.l}>{strip(c.figs[0].l)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
