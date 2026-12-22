import Link from 'next/link'
import type { CSSProperties } from 'react'
import { AI_IDS, AI_SLUG, aiColor, aiUi } from '@/content/ai'
import { getCase } from '@/content/cases-i18n'
import { HTML_LANG, localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Shot } from '@/components/ui/Shot'
import { LiveCard } from '@/components/home/Works/LiveCard'
import { pad } from './text'
import styles from './AiPage.module.css'
import hub from './AiHub.module.css'

/**
 * Раздел «ИИ-кейсы» — короткий обзор, который удобно отправить одной ссылкой: что это за раздел
 * одной фразой и четыре карточки с превью, «что это» и «кому подходит». Разбор каждого
 * со схемами и замерами — на странице его кейса, как у остальных работ портфолио
 */
export function AiPage({ locale }: { locale: Locale }) {
  const t = aiUi(locale)
  const o = t.overview
  const home = localePath(locale, '/')

  return (
    <div lang={HTML_LANG[locale]} className={styles.root} data-ai>
      <section className={`${styles.hero} ${hub.hero}`} data-case="" style={{ '--case-color': aiColor('haiku') } as CSSProperties}>
        <div className="container">
          <Link href={`${home}#works`} className={styles.back}>
            <Arrow dir="left" />
            {t.back}
          </Link>
          <div className={styles.meta}>
            <span>
              {t.label} · {o.kicker}
            </span>
            <span>{pad(AI_IDS.length)}</span>
          </div>
          <div className={styles.heroText}>
            <h1 className={styles.h1}>
              {o.h1a} <span className={styles.h1b}>{o.h1b}</span>
            </h1>
            <p className={styles.lead}>{o.lead}</p>
          </div>
        </div>
      </section>

      <section className={hub.cards}>
        <div className="container">
          <ol className={hub.grid}>
            {AI_IDS.map((id, i) => {
              const slug = AI_SLUG[id]
              const item = getCase(locale, slug)
              const card = t.cards[id]
              const media = item?.card
              return (
                <li key={id} data-case="" style={{ '--case-color': aiColor(id) } as CSSProperties}>
                  <Reveal className={hub.reveal}>
                    <Link href={localePath(locale, `/cases/${slug}/`)} className={hub.card}>
                      <span className={hub.media}>
                        {media && <Shot shot={{ ...media, caption: card.name }} className={hub.image} eager={i < 2} />}
                        {media?.live && <LiveCard src={media.live} steel={media.steel} />}
                      </span>
                      <span className={hub.cardMeta}>
                        <span className={hub.cardN}>{pad(i + 1)}</span>
                        <span>{card.tag}</span>
                      </span>
                      <span className={hub.cardTitle}>{card.name}</span>
                      <span className={hub.rows}>
                        <span className={hub.row}>
                          <span className={hub.rowLabel}>{o.what}</span>
                          <span className={hub.rowText}>{card.what}</span>
                        </span>
                        <span className={hub.row}>
                          <span className={hub.rowLabel}>{o.who}</span>
                          <span className={hub.rowText}>{card.who}</span>
                        </span>
                      </span>
                      {card.figs.map((f) => (
                        <span key={f.l} className={hub.fig}>
                          <b>{f.v}</b>
                          <span>{f.l}</span>
                        </span>
                      ))}
                      <span className={hub.open}>
                        {o.open}
                        <Arrow />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className={styles.final}>
        <div className="container">
          <Reveal className={styles.finalInner}>
            <p className={styles.finalTitle}>{t.contact.title}</p>
            <p className={styles.finalText}>{t.contact.text}</p>
            <div className={styles.heroBtns}>
              <Button href={`${home}#contact`}>{t.contact.btn}</Button>
              <Button href={`${home}#works`} variant="ghost">
                {t.back}
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
