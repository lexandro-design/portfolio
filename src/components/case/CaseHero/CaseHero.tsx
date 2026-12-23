import type { CSSProperties } from 'react'
import Link from 'next/link'
import { isLong, type Case } from '@/content/cases'
import type { Flow } from '@/content/flows'
import { getStage } from '@/content/stage'
import type { Dict } from '@/i18n/dict'
import { Arrow } from '@/components/ui/Arrow'
import { ClientLogo } from '@/components/ui/ClientLogo'
import { FlowCard } from '@/components/ui/FlowCard'
import { nobr } from '@/components/ui/Nobr'
import { HeroStage } from '../HeroStage'
import styles from './CaseHero.module.css'

const pad = (n: number) => String(n).padStart(2, '0')

type Props = {
  item: Case
  index: number
  total: number
  t: Dict['case']
  directions: Dict['works']['directions']
  /** «Все кейсы» — главная на своём языке, у ИИ-кейсов страница /ai/ */
  back: { href: string; label: string }
  /** Главы раскрытия — оглавление справа от лида, ссылки на якоря блоков */
  chapters: { id: string; title: string }[]
  /** У автоматизаций справа живая схема «как работает», оглавление уходит под лид */
  flow?: Flow | null
  /** Кем я был в проекте: на телефоне строкой под лидом, шире стоит в блоке «Коротко» */
  role?: string
}

/** Роль в проекте. Кто открыл кейс по ссылке с телефона, видит её на первом-втором экране, а не на четвёртом */
export function Mine({ role, label }: { role?: string; label: string }) {
  if (!role) return null
  return (
    <p className={styles.mine}>
      <span>{label}</span>
      {role}
    </p>
  )
}

/**
 * Шапка кейса: назад, мета, заголовок, лид и оглавление глав, факты строкой.
 * У автоматизаций справа вместо оглавления крутится схема «как работает».
 * У дизайн-кейсов рядом с лидом объёмная сцена из экранов (content/stage.ts):
 * работа видна на первом экране, оглавление уходит строкой под неё
 */
export function CaseHero({ item, index, total, t, directions, back, chapters, flow, role }: Props) {
  const facts = [
    { label: t.facts.client, value: item.client },
    { label: t.facts.year, value: item.year },
    { label: t.facts.direction, value: item.directions.map((d) => directions[d]).join(', ') },
    { label: t.facts.stack, value: item.stack.join(' · ') },
  ]

  // Оглавление из одного пункта ничего не сообщает
  const toc = chapters.length > 1 && (
    <nav className={styles.toc} aria-label={t.toc}>
      <span className={styles.tocLabel}>{t.toc}</span>
      <ol style={{ '--cols': chapters.length > 5 ? Math.ceil(chapters.length / 2) : chapters.length } as CSSProperties}>
        {chapters.map((c, i) => (
          <li key={c.id} style={{ animationDelay: `${240 + i * 60}ms` }}>
            <a href={`#${c.id}`}>
              <span className={styles.tocN}>{pad(i + 1)}</span>
              <span className={styles.tocTitle}>{c.title}</span>
              <Arrow size={14} dir="down" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )

  const stage = getStage(item.slug)
  const kind = stage && (stage.world ? 'world' : stage.film ? 'film' : stage.model ? 'model' : '3d')

  return (
    <header
      className={styles.hero}
      data-stage={kind}
      data-light={stage?.world?.light || undefined}
      data-cut={stage?.world?.cut || undefined}
      data-scrub={stage?.world?.scrub ? '' : undefined}
      data-long={isLong(item) || undefined}
      style={stage?.world ? ({ '--world': stage.world.color, '--wide': `${stage.world.wide ?? 68}vw`, '--part': ((stage.world.wide ?? 68) * 1.1) / 100 } as CSSProperties) : undefined}
    >
      <div className="container">
        <div className={styles.top}>
          <Link href={back.href} className={styles.back}>
            <Arrow dir="left" />
            {back.label}
          </Link>

          <div className={styles.meta}>
            <span>
              {t.num} {pad(index)} / {pad(total)} · {item.label}
            </span>
            <span className={styles.metaEnd}>
              {item.logo && <ClientLogo logo={item.logo} label={item.client} className={styles.logo} />}
              <span data-year>{item.year}</span>
            </span>
          </div>

          <h1 className={styles.title}>
            {nobr(item.title)}
            <span className={styles.tagline}>{nobr(item.tagline)}</span>
          </h1>

          <div className={styles.intro} data-flow={flow ? '' : undefined} data-stage={stage ? '' : undefined}>
            <div className={styles.lead}>
              <p>{item.lead}</p>
              <Mine role={role} label={t.brief.role} />
              {item.credit && (
                <a href={item.credit.href} target="_blank" rel="noreferrer" className={styles.credit}>
                  <span className={styles.creditRole}>{item.credit.kind === 'with' ? t.creditWith : t.credit}</span>
                  <span>github.com/{item.credit.handle}</span>
                  <Arrow size={14} dir="up-right" />
                </a>
              )}
              {flow && !stage && toc}
            </div>

            {stage ? (
              <div className={styles.stage}>
                <HeroStage stage={stage} label={`${item.title}: ${item.tagline}`} hint={t.fire} drag={t.drag} />
              </div>
            ) : flow ? (
              <div className={styles.flow}>
                <FlowCard flow={flow} size="big" />
              </div>
            ) : (
              toc
            )}
          </div>
        </div>

        {stage && toc}

        <dl className={styles.facts}>
          {facts.map((f) => (
            <div key={f.label} className={styles.fact}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
          {item.link && (
            <div className={styles.fact}>
              <dt>{t.facts.site}</dt>
              <dd>
                <a href={item.link.href} target="_blank" rel="noreferrer" className={styles.site}>
                  {item.link.label}
                  <Arrow size={12} dir="up-right" />
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </header>
  )
}
