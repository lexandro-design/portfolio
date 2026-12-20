import type { CSSProperties } from 'react'
import { AI_IDS, aiColor, aiUi, getAi, type AiId } from '@/content/ai'
import type { Locale } from '@/i18n/config'
import { Reveal } from '@/components/ui/Reveal'
import { AiMotion } from './AiMotion'
import { AiSeries } from './AiSeries'
import { html, kick, pad } from './text'
import styles from './AiPage.module.css'
import hub from './AiHub.module.css'

/**
 * Разбор с замерами на странице кейса: схемы, демо и цифры из материалов кейса,
 * под ним серия из четырёх ИИ-кейсов. У Хайку сверху настоящая команда из лога
 */
export function AiStudy({ locale, id }: { locale: Locale; id: AiId }) {
  const d = getAi(locale)
  const t = aiUi(locale)
  const c = d.cases.find((x) => x.id === id)
  if (!c) return null
  const n = AI_IDS.indexOf(id) + 1
  return (
    <div className={styles.root} data-ai>
      <section className={styles.case} data-case="" style={{ '--case-color': aiColor(id) } as CSSProperties}>
        <div className="container">
          <Reveal className={styles.sectionHead}>
            <span>
              {t.series.study} · {kick(c.kicker)}
            </span>
            <span className={styles.caseNo}>
              {pad(n)} / {pad(AI_IDS.length)}
            </span>
          </Reveal>
          {id === 'haiku' && (
            <div className={hub.live} data-hero="">
              <p className={hub.liveSay}>
                <span dangerouslySetInnerHTML={html(d.hero.h1a)} />{' '}
                <span className={styles.h1b} dangerouslySetInnerHTML={html(d.hero.h1b)} />
              </p>
              <div className={styles.liveWrap} dangerouslySetInnerHTML={html(d.hero.live)} />
            </div>
          )}
          <div className={styles.body} dangerouslySetInnerHTML={html(c.body)} />
        </div>
      </section>
      <AiSeries locale={locale} current={id} />
      <AiMotion locale={locale} />
    </div>
  )
}
