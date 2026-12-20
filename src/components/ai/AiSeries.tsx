import Link from 'next/link'
import type { CSSProperties } from 'react'
import { AI_IDS, AI_SLUG, aiColor, aiUi, type AiId } from '@/content/ai'
import { localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Reveal } from '@/components/ui/Reveal'
import { pad } from './text'
import styles from './AiHub.module.css'

/**
 * Серия «ИИ-кейсы» на странице одного из четырёх кейсов: переход к трём другим
 * и к обзору /ai/, где все четыре на одной странице
 */
export function AiSeries({ locale, current }: { locale: Locale; current: AiId }) {
  const t = aiUi(locale)
  const n = AI_IDS.indexOf(current) + 1
  return (
    <section className={styles.series}>
      <div className="container">
        <Reveal className={styles.seriesHead}>
          <span>
            {t.series.label} · {pad(n)} / {pad(AI_IDS.length)}
          </span>
          <Link href={localePath(locale, '/ai/')} className={styles.seriesAll}>
            {t.series.all}
            <Arrow size={16} />
          </Link>
        </Reveal>
        <ol className={styles.seriesList}>
          {AI_IDS.map((id, i) => {
            const card = t.cards[id]
            const here = id === current
            return (
              <li key={id} data-case="" style={{ '--case-color': aiColor(id) } as CSSProperties}>
                <Link
                  href={localePath(locale, `/cases/${AI_SLUG[id]}/`)}
                  className={styles.seriesItem}
                  aria-current={here ? 'page' : undefined}
                >
                  <span className={styles.seriesN}>{pad(i + 1)}</span>
                  <span className={styles.seriesName}>{card.name}</span>
                  <span className={styles.seriesTag}>{here ? t.series.here : card.tag}</span>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
