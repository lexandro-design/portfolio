import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import { caseColor } from '@/content/cases'
import { getCase, getListed } from '@/content/cases-i18n'
import { HTML_LANG, localePath, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { liveOf } from '@/content/flows'
import { paceOf } from '@/content/pace'
import { getShowcase } from '@/content/showcase'
import { getCast } from '@/content/casts'
import { getScene } from '@/content/scenes'
import { SCENES } from './Scenes'
import { Brief } from './Brief/Brief'
import { CaseBody } from './CaseBody'
import { CaseCta } from './CaseCta'
import { ChapterRail } from './ChapterRail'
import { Showcase, chapterId } from './Showcase/Showcase'
import { CaseHero } from './CaseHero'
import { Lightbox } from './Lightbox'
import { NextCase } from './NextCase'
import { AiStudy } from '@/components/ai/AiStudy'
import { AI_IDS, AI_SLUG, aiIdOf, aiUi, hasAi, linkOnly } from '@/content/ai'

/** Разделы, которые почти дословно повторяют блок «Коротко»: дважды одно и то же не показываем */
const SAID: Record<string, number[]> = {
  'meeting-rooms': [2],
  lotus: [0],
  'tg-assistant': [0, 2],
  'ai-console': [0],
  'pix-bi': [1],
  'garden-td': [3],
  'relay-desk': [6],
}

/** Кадров мало и все уже стоят в главах: лента «Все экраны» повторила бы их второй раз */
const NO_GALLERY = new Set(['tetrasis', 'osq', 'ubiray-rf', 'lotus', 'reckon', 'prof-study', 'garden-td', 'meeting-rooms'])

/** Сцены, которые не заменяют первую главу: показ под ними идёт целиком */
const WHOLE = new Set(['relay-desk'])

/** Страница кейса на любом языке */
export function CasePage({ locale, slug }: { locale: Locale; slug: string }) {
  const item = getCase(locale, slug)
  if (!item) notFound()

  const t = getDict(locale)
  // Четыре ИИ-кейса — свой круг: номер, «следующий» и «назад» ведут внутри него, остальной сайт их не показывает
  const items = linkOnly(slug) ? AI_IDS.flatMap((id) => getCase(locale, AI_SLUG[id]) ?? []) : getListed(locale)
  const index = items.findIndex((c) => c.slug === slug)
  const next = items[(index + 1) % items.length]
  const prev = items[(index - 1 + items.length) % items.length]
  // Вместо общего показа у них разбор с замерами, он есть на русском и английском
  const study = hasAi(locale) ? aiIdOf(slug) : undefined
  const back = study
    ? { href: localePath(locale, '/ai/'), label: aiUi(locale).label }
    : { href: localePath(locale, '/#works'), label: t.case.back }
  const show = getShowcase(locale, slug)
  const cast = getCast(locale, slug)
  const pace = paceOf(item, show)
  const chapters = (show?.blocks ?? []).map((b, i) => ({ id: chapterId(i), title: b.title }))
  // Разделы текста, ставшие пояснением к главам, в хвосте не повторяются
  // Только из тех глав, что выводятся: у кейса со сценой первую заменяет сцена, и её текст иначе пропал бы
  const all = show?.blocks ?? []
  const printed = !SCENES[slug] || WHOLE.has(slug) ? all : all.length > 1 ? all.slice(1) : []
  const used = printed.flatMap((b) => (b.section === undefined ? [] : [b.section]))
  // Задача уже сказана в блоке «Коротко»
  if (show) {
    const task = t.case.brief.task.toLowerCase()
    used.push(...item.sections.flatMap((s, i) => (s.title.toLowerCase() === task ? [i] : [])))
  }

  used.push(...(SAID[slug] ?? []))

  // Кейс со своей сценой: она стоит вместо шапки, «Коротко» и плеера первой главы
  const Scene = SCENES[slug]
  const scene = Scene ? getScene(locale, slug) : null
  // Кнопка «заказать такой же»: у каждого кейса свой предмет заказа и свой текст заявки
  const thing = t.case.order.kinds[item.order]
  const want = t.case.order.want.replace('{x}', thing).replace('{title}', item.title)
  const cta = (
    <CaseCta
      title={t.case.cta}
      order={t.case.order.label.replace('{x}', thing)}
      write={t.nav.write}
      href={`${localePath(locale, '/')}?like=${slug}#brief`}
      message={`${t.contact.brief.hello}\n${want}`}
    />
  )
  // Увеличение по нажатию нужно и кадрам из shots, и отдельным иллюстрациям в главах
  const zoom = item.shots.length > 0 || (show?.blocks ?? []).some((b) => b.kind === 'frames')
  const lightbox = zoom ? (
    <Lightbox labels={{ viewer: t.case.viewer, close: t.case.close, prev: t.case.prev, next: t.case.nextShot }} />
  ) : null
  if (Scene && scene && show) {
    const facts = [
      { label: t.case.facts.client, value: item.client },
      { label: t.case.facts.year, value: item.year },
      { label: t.case.facts.direction, value: item.directions.map((d) => t.works.directions[d]).join(', ') },
      { label: t.case.facts.stack, value: item.stack.join(' · ') },
      ...(item.link ? [{ label: t.case.facts.site, value: item.link.label, href: item.link.href }] : []),
      ...(item.credit
        ? [
            {
              label: item.credit.kind === 'with' ? t.case.creditWith : t.case.credit,
              value: `github.com/${item.credit.handle}`,
              href: item.credit.href,
            },
          ]
        : []),
    ]
    return (
      <div
        lang={HTML_LANG[locale]}
        data-case
        data-scene={slug}
        data-shots="light"
        data-pace={pace}
        style={caseColor(slug) ? ({ '--case-color': caseColor(slug) } as CSSProperties) : undefined}
      >
        <Scene
          item={item}
          meta={{ index: index + 1, total: items.length, back, drag: t.case.drag, num: t.case.num, role: study ? undefined : show.brief?.role, roleLabel: t.case.brief.role }}
          facts={facts}
          brief={study ? null : show.brief}
          t={t.case}
          data={scene}
        />
        {study ? (
          <AiStudy locale={locale} id={study} />
        ) : (
          <>
            {(WHOLE.has(slug) || show.blocks.length > 1) && (
              <Showcase data={show} item={item} t={t.case.show} pace={pace} part={WHOLE.has(slug) ? 'all' : 'rest'} from={1} />
            )}
            <CaseBody item={item} t={t.case} used={used} gallery={!NO_GALLERY.has(slug)} />
          </>
        )}
        {cta}
        <NextCase
          item={next}
          index={items.indexOf(next) + 1}
          total={items.length}
          href={localePath(locale, `/cases/${next.slug}/`)}
          label={t.case.next}
          prev={{ title: prev.title, href: localePath(locale, `/cases/${prev.slug}/`), label: t.case.prevCase }}
        />
        {lightbox}
      </div>
    )
  }

  return (
    <div
      lang={HTML_LANG[locale]}
      data-case
      data-shots="light"
      data-pace={pace}
      style={caseColor(slug) ? ({ '--case-color': caseColor(slug) } as CSSProperties) : undefined}
    >
      <CaseHero
        item={item}
        index={index + 1}
        total={items.length}
        t={t.case}
        directions={t.works.directions}
        back={back}
        chapters={study ? [] : chapters}
        flow={liveOf(item, show, cast)}
        role={study ? undefined : show?.brief?.role}
      />
      {study ? (
        <AiStudy locale={locale} id={study} />
      ) : (
        <>
          {show && pace === 'show' && <Showcase data={show} item={item} t={t.case.show} pace={pace} part="lead" />}
          {show && <Brief brief={show.brief} t={t.case.brief} />}
          {show && <Showcase data={show} item={item} t={t.case.show} pace={pace} part={pace === 'show' ? 'rest' : 'all'} cast={cast} />}
          <CaseBody item={item} t={t.case} used={used} gallery={!NO_GALLERY.has(slug)} />
          {chapters.length > 1 && <ChapterRail chapters={chapters} label={t.case.toc} />}
        </>
      )}
      {cta}
      <NextCase
        item={next}
        index={items.indexOf(next) + 1}
        total={items.length}
        href={localePath(locale, `/cases/${next.slug}/`)}
        label={t.case.next}
        prev={{ title: prev.title, href: localePath(locale, `/cases/${prev.slug}/`), label: t.case.prevCase }}
      />
      {lightbox}
    </div>
  )
}
