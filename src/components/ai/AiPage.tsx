import Link from 'next/link'
import type { CSSProperties } from 'react'
import { AI_SLUG, aiColor, aiUi, getAi } from '@/content/ai'
import { HTML_LANG, localePath, type Locale } from '@/i18n/config'
import { Arrow } from '@/components/ui/Arrow'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { AiMotion } from './AiMotion'
import styles from './AiPage.module.css'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const html = (s: string) => ({ __html: s.replaceAll('%%BASE%%', BASE) })
const pad = (n: number) => String(n).padStart(2, '0')
const tint = (id: string) => ({ '--case-color': aiColor(id) }) as CSSProperties

/** «Кейс 01 · в жилой квартире с октября 2026» → «в жилой квартире с октября 2026»: номер стоит отдельно */
const kick = (s: string) => s.replace(/^(Кейс|Case)\s*\d+\s*·\s*/i, '')

/**
 * Раздел «ИИ-кейсы»: первый экран с живой командой Хайку, оглавление из четырёх разборов
 * и сами разборы. Шапка, кнопки, подписи и сетка — те же, что у кейсов портфолио;
 * схемы и демо приходят разметкой из материалов кейсов и красятся токенами темы
 */
export function AiPage({ locale }: { locale: Locale }) {
  const d = getAi(locale)
  const t = aiUi(locale)
  const home = localePath(locale, '/')
  const total = d.cases.length

  return (
    <div lang={HTML_LANG[locale]} className={styles.root} data-ai>
      <section className={styles.hero} data-case="" data-hero="" style={tint('haiku')}>
        <div className="container">
          <Link href={`${home}#works`} className={styles.back}>
            <Arrow dir="left" />
            {t.back}
          </Link>
          <div className={styles.meta}>
            <span>
              {t.label} · {d.hero.kicker.replace(/^[^·]*·\s*/, '')}
            </span>
            <span>2026</span>
          </div>
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <h1 className={styles.h1}>
                <span dangerouslySetInnerHTML={html(d.hero.h1a)} />{' '}
                <span className={styles.h1b} dangerouslySetInnerHTML={html(d.hero.h1b)} />
              </h1>
              <p className={styles.lead} dangerouslySetInnerHTML={html(d.hero.lead)} />
              <div className={styles.heroBtns}>
                <Button href="#haiku">{d.hero.go}</Button>
                <Button href="#cases" variant="ghost">
                  {d.hero.all}
                </Button>
              </div>
            </div>
            <div className={styles.liveWrap} dangerouslySetInnerHTML={html(d.hero.live)} />
          </div>
        </div>
      </section>

      <section id="cases" className={styles.index}>
        <div className="container">
          <Reveal className={styles.sectionHead}>
            <span>
              01 / {pad(total + 1)} · {t.cases}
            </span>
            <span>{pad(total)}</span>
          </Reveal>
          <ol className={styles.idx}>
            {d.index.map((c, i) => (
              <li key={c.id} data-case="" style={tint(c.id)} data-main={i === 0 ? '' : undefined}>
                <a href={`#${c.id}`} className={styles.idxLink}>
                  <span className={styles.idxN}>{c.n}</span>
                  <span className={styles.idxTitle} dangerouslySetInnerHTML={html(c.title)} />
                  <span className={styles.idxFigs}>
                    {c.figs.map((f, k) => (
                      <span key={k} className={styles.idxFig}>
                        <span className={styles.idxV} dangerouslySetInnerHTML={html(f.v)} />
                        <span className={styles.idxL} dangerouslySetInnerHTML={html(f.l)} />
                      </span>
                    ))}
                  </span>
                  <span className={styles.idxGo}>
                    <Arrow dir="down" size={16} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {d.cases.map((c, i) => {
        const slug = AI_SLUG[c.id]
        return (
          <section key={c.id} id={c.id} className={styles.case} data-case="" style={tint(c.id)}>
            <div className="container">
              <Reveal className={styles.sectionHead}>
                <span>
                  {pad(i + 2)} / {pad(total + 1)} · {kick(c.kicker)}
                </span>
                <span className={styles.caseNo}>{pad(i + 1)}</span>
              </Reveal>
              <Reveal className={styles.caseHead}>
                <h2 className={styles.h2} dangerouslySetInnerHTML={html(c.title)} />
                <p className={styles.caseLead} dangerouslySetInnerHTML={html(c.lead)} />
              </Reveal>
              <div className={styles.body} dangerouslySetInnerHTML={html(c.body)} />
              {c.cta && (
                <Reveal className={styles.cta}>
                  <div>
                    <p className={styles.ctaTitle} dangerouslySetInnerHTML={html(c.cta.title)} />
                    <p className={styles.ctaText} dangerouslySetInnerHTML={html(c.cta.text)} />
                  </div>
                  <div className={styles.ctaBtns}>
                    <Button href={`${home}?like=${slug}#brief`}>{c.cta.btn}</Button>
                  </div>
                </Reveal>
              )}
            </div>
          </section>
        )
      })}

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

      <AiMotion locale={locale} />
    </div>
  )
}
