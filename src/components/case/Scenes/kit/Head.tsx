import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { isLong } from '@/content/cases'
import { Arrow } from '@/components/ui/Arrow'
import { ClientLogo } from '@/components/ui/ClientLogo'
import { getStage } from '@/content/stage'
import { HeroStage } from '@/components/case/HeroStage'
import { nobr } from '@/components/ui/Nobr'
import type { SceneProps } from '../types'
import { Mine } from '@/components/case/CaseHero/CaseHero'
import hero from '@/components/case/CaseHero/CaseHero.module.css'
import styles from './Head.module.css'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Детали шапки кейса для сцен. Та же типографика и те же линии, что у общей
 * шапки, но сцена сама решает, где им стоять и в каком порядке
 */

export function Back({ meta }: Pick<SceneProps, 'meta'>) {
  return (
    <Link href={meta.back.href} className={hero.back}>
      <Arrow dir="left" />
      {meta.back.label}
    </Link>
  )
}

export function Meta({ item, meta, className }: Pick<SceneProps, 'item' | 'meta'> & { className?: string }) {
  return (
    <div className={[hero.meta, className].filter(Boolean).join(' ')}>
      <span>
        {meta.num} {pad(meta.index)} / {pad(meta.total)} · {item.label}
      </span>
      <span className={hero.metaEnd}>
        {item.logo && <ClientLogo logo={item.logo} label={item.client} className={hero.logo} />}
        <span data-year>{item.year}</span>
      </span>
    </div>
  )
}

export function Title({ item, className }: Pick<SceneProps, 'item'> & { className?: string }) {
  return (
    <h1 className={[hero.title, className].filter(Boolean).join(' ')}>
      {nobr(item.title)}
      <span className={hero.tagline}>{nobr(item.tagline)}</span>
    </h1>
  )
}

/**
 * Верх страницы: назад, мета, заголовок. Есть у кейса свой мир (content/stage.ts),
 * шапка становится полосой во всю ширину в его цвете, лид переезжает сюда же
 */
export function Top({ item, meta }: Pick<SceneProps, 'item' | 'meta'>) {
  const stage = getStage(item.slug)
  const head = (
    <>
      <Back meta={meta} />
      <Meta item={item} meta={meta} />
      <Title item={item} />
    </>
  )
  if (!stage?.world)
    return (
      <>
        {head}
        <p className={`${hero.lead} ${styles.under}`}>{item.lead}</p>
        <Mine role={meta.role} label={meta.roleLabel} />
      </>
    )

  const { color, wide = 68, light, cut } = stage.world
  return (
    <div
      className={`${hero.hero} ${styles.band}`}
      data-stage="world"
      data-light={light || undefined}
      data-cut={cut || undefined}
      data-scrub={stage.world.scrub ? '' : undefined}
      data-long={isLong(item) || undefined}
      style={{ '--world': color, '--wide': `${wide}vw`, '--part': (wide * 1.1) / 100 } as CSSProperties}
    >
      <div className="container">
        <div className={hero.top}>
          {head}
          <div className={hero.intro} data-stage="">
            <div className={hero.lead}>
              <p>{item.lead}</p>
              <Mine role={meta.role} label={meta.roleLabel} />
            </div>
            <div className={hero.stage}>
              <HeroStage stage={stage} label={`${item.title}: ${item.tagline}`} hint="" drag={meta.drag} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Лид под сценой. Если он уже стоит в шапке-мире, второй раз не нужен.
 * На телефоне он переезжает под заголовок (Top): до низа сцены там несколько экранов
 */
export function Lead({ item, className, children }: Pick<SceneProps, 'item'> & { className?: string; children?: ReactNode }) {
  if (getStage(item.slug)?.world) return children ? <div className={hero.lead}>{children}</div> : null
  return (
    <div className={[hero.lead, children ? null : styles.later, className].filter(Boolean).join(' ')}>
      <p className={styles.later}>{item.lead}</p>
      {children}
    </div>
  )
}

export function Facts({ facts, className }: Pick<SceneProps, 'facts'> & { className?: string }) {
  return (
    <dl className={[hero.facts, className].filter(Boolean).join(' ')}>
      {facts.map((f) => (
        <div key={f.label} className={hero.fact}>
          <dt>{f.label}</dt>
          <dd>
            {f.href ? (
              <a href={f.href} target="_blank" rel="noreferrer" className={hero.site}>
                {f.value}
                <Arrow size={12} dir="up-right" />
              </a>
            ) : (
              f.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Подпись моно капителью: ярлык над блоком, «внутри», «пример» */
export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={[styles.mono, className].filter(Boolean).join(' ')}>{children}</span>
}

/** Подпись под сценой: имитация экрана, примеры условные */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={[styles.note, className].filter(Boolean).join(' ')}>{children}</p>
}

/** Подпись текущего шага: что сейчас произошло. Высота держится, чтобы страница не прыгала */
export function Cap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p key={String(children)} className={[styles.cap, className].filter(Boolean).join(' ')}>
      {children}
    </p>
  )
}
