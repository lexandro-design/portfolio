'use client'

import { useEffect, useState } from 'react'
import type { SceneProps } from '../types'
import { Back, Brief, Cap, Controls, Facts, Lead, Meta, Mono, Note, Reveal, Title, usePlay } from '../kit'
import scene from '../Scene.module.css'
import styles from './Scene.module.css'

type Post = { tag: string; text: string; cut: string | null; take: boolean | null; note: string }
type Station = { k: string; t: string; n: string }
type Data = {
  feed: { title: string; tick: string; gate1: string; gate2: string; pass: string }
  posts: Post[]
  totals: { note: string; items: { l: string; v: string }[] }
  line: { title: string; stations: Station[] }
  office: { maker: string; checker: string; round: string; back: string; ok: string }
  human: { yes: string; fix: string }
  steps: string[]
  rules: string[]
}

/** Шаги: лента, правила, модель и отклик, выбор и папка, офис, сдача по кнопке человека */
const SPANS = [2600, 3000, 3200, 2800, 3800, 3400]

/** Вторая половина шага: офис принимает со второго раунда, человек нажимает «Да» */
const LATE_MS = 1600

/** С какого шага горит станция заказа: отклик, папка, офис, человек, сдано */
const LIT = [2, 3, 4, 5, 5]

/**
 * Цех. Слева лента заказов проходит два сита: правила без модели и решение
 * модели «браться ли». Справа путь одного выигранного заказа по станциям:
 * отклик, папка, офис агентов (исполнитель и проверяющий, раунды), кнопка
 * человека и сдача. Под лентой настоящие итоги пилота, заказы в ленте вымышленные
 */
export function Scene({ item, meta, facts, brief, t, data }: SceneProps) {
  const d = data as unknown as Data
  const [ref, play] = usePlay(SPANS)
  const { step } = play

  const [lateAt, setLateAt] = useState(-1)
  useEffect(() => {
    if (!play.inView || play.stopped) return
    const id = window.setTimeout(() => setLateAt(step), LATE_MS)
    return () => window.clearTimeout(id)
  }, [step, play.inView, play.stopped])
  const late = play.stopped || lateAt === step

  // Станция «сдано» загорается после нажатия «Да»
  const lit = (i: number) => step > LIT[i] || (step === LIT[i] && (i < 4 || late))
  const now = (i: number) =>
    i === 4 ? step === 5 && late : step === LIT[i] && !(i === 3 && late)
  const round = step > 4 || (step === 4 && late) ? 2 : 1

  return (
    <header ref={ref} className={`${scene.scene} ${styles.root}`}>
      <div className="container">
        <Back meta={meta} />
        <Meta item={item} meta={meta} />
        <Title item={item} />

        <div className={styles.stage}>
          {/* Лента: правила без модели, потом решение модели */}
          <section className={styles.feed} aria-label={d.feed.title}>
            <div className={styles.head}>
              <Mono className={styles.tick}>
                <i className={styles.pulse} data-on={play.playing || undefined} aria-hidden="true" />
                {d.feed.tick}
              </Mono>
              <Mono className={styles.g1}>{d.feed.gate1}</Mono>
              <Mono className={styles.g2}>{d.feed.gate2}</Mono>
            </div>

            <ol className={styles.rows}>
              {d.posts.map((p, i) => {
                const cut = step >= 1 && p.cut !== null
                const judged = step >= 2 && p.cut === null
                const take = judged && p.take === true
                const skip = judged && p.take === false
                return (
                  <li
                    key={p.tag + p.text}
                    className={styles.row}
                    style={{ animationDelay: `${i * 150}ms` }}
                    data-cut={cut || undefined}
                    data-skip={skip || undefined}
                    data-take={take || undefined}
                  >
                    <div className={styles.post}>
                      <span className={styles.tag}>{p.tag}</span>
                      <span className={styles.text}>{p.text}</span>
                    </div>
                    <div className={styles.gate1}>
                      {cut ? (
                        <span className={styles.reason}>{p.cut}</span>
                      ) : step >= 1 ? (
                        <span className={styles.ok}>✓ {d.feed.pass}</span>
                      ) : (
                        <span className={styles.wait}>·</span>
                      )}
                    </div>
                    <div className={styles.gate2}>
                      {judged ? (
                        <span className={styles.verdict} style={{ animationDelay: `${i * 120}ms` }}>
                          {p.note}
                        </span>
                      ) : (
                        <span className={styles.wait}>{cut ? '' : '·'}</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>

            <dl className={styles.totals}>
              {d.totals.items.map((x, i) => (
                <div key={x.l} data-on={step >= i || undefined}>
                  <dt>{x.l}</dt>
                  <dd>{x.v}</dd>
                </div>
              ))}
            </dl>
            <Mono className={styles.period}>{d.totals.note}</Mono>
          </section>

          {/* Путь одного выигранного заказа */}
          <section className={styles.line} aria-label={d.line.title}>
            <Mono className={styles.lineHead}>{d.line.title}</Mono>
            <ol className={styles.stations}>
              {d.line.stations.map((s, i) => (
                <li
                  key={s.k}
                  className={styles.station}
                  data-lit={lit(i) || undefined}
                  data-now={(lit(i) && now(i)) || undefined}
                >
                  <i className={styles.dot} aria-hidden="true" />
                  <div className={styles.body}>
                    <span className={styles.k}>{s.k}</span>
                    <b className={styles.t}>{s.t}</b>
                    <span className={styles.n}>{s.n}</span>

                    {i === 2 && step >= 4 && (
                      <span className={styles.office}>
                        <span className={styles.desk}>{d.office.maker}</span>
                        <span className={styles.pass} data-back={round === 1 || undefined}>
                          {round === 1 ? `← ${d.office.back}` : `→ ${d.office.ok} ✓`}
                        </span>
                        <span className={styles.desk}>{d.office.checker}</span>
                        <Mono className={styles.round}>
                          {d.office.round} {round}
                        </Mono>
                      </span>
                    )}

                    {i === 3 && step >= 5 && (
                      <span className={styles.keys}>
                        <span className={styles.key} data-pressed={late || undefined}>
                          {d.human.yes}
                        </span>
                        <span className={styles.key}>{d.human.fix}</span>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className={styles.under}>
          <Cap className={styles.cap}>{d.steps[step]}</Cap>
          <Controls
            play={play}
            t={{ ...t.show.cast, prev: t.show.prev, next: t.show.next }}
            className={styles.controls}
          />
          <Note>{t.show.cast.demo}</Note>
        </div>

        <Reveal className={styles.intro}>
          <Lead item={item} />
          <Facts facts={facts} className={styles.facts} />
          <ul className={styles.rules}>
            {d.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Reveal>
      </div>
      <Brief brief={brief} t={t.brief} />
    </header>
  )
}
