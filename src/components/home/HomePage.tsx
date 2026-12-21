import { sectionIndex, THEMES } from '@/content/site'
import { getCases, getListed } from '@/content/cases-i18n'
import { AI_LOCALES } from '@/content/ai'
import { CAST_COUNT, getCast } from '@/content/casts'
import { previewOf } from '@/content/flows'
import { getShowcase } from '@/content/showcase'
import { HTML_LANG, localePath, LOCALES, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { agree } from '@/lib/plural'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { About } from './About'
import { Contact } from './Contact'
import { Hero } from './Hero'
import { Principles } from './Principles'
import { Process } from './Process'
import { Services } from './Services'
import { System } from './System'
import { Works } from './Works'
import styles from './HomePage.module.css'

/** Настоящий пример к шагу работы: текст берётся из блока «Коротко» кейса, поэтому переводится сам.
    Без номера берётся задача, с номером строка «что сделано» */
const EXAMPLES: { slug: string; did?: number }[] = [
  { slug: 'food-assistants' },
  { slug: 'parfumeria', did: 1 },
  { slug: 'svarnoy52', did: 1 },
  { slug: 'mail-to-crm', did: 2 },
  { slug: 'mimimibot', did: 2 },
]
const GROUPS = ['own', 'freelance', 'titan', 'entersales'] as const
/** Спокойный вид: три работы прямо на первом экране */
const CALM_WORKS = ['parfumeria', 'prosoft', 'otrx']

/** Главная на любом языке: одни и те же секции, тексты из словаря */
export function HomePage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const all = getCases(locale)
  // Четыре ИИ-кейса на главной не показываем: они открываются по прямой ссылке /ai/
  const items = getListed(locale)
  const base = localePath(locale, '').replace(/\/$/, '')
  // Автоматизации в карточках показывают, как работают, — схема из их же демо
  const flows = Object.fromEntries(items.map((c) => [c.slug, previewOf(c, getShowcase(locale, c.slug), getCast(locale, c.slug))]))

  // Цифры кейсов из блока «Коротко»: крупная плитка подборки показывает их рядом с названием
  const facts = Object.fromEntries(items.map((c) => [c.slug, getShowcase(locale, c.slug)?.brief.nums ?? []]))

  const n = t.system.stack.numbers
  // Главная и кейсы на каждом языке плюс обзор /ai/ там, где он есть
  const pages = (all.length + 1) * LOCALES.length + AI_LOCALES.length
  const count = (v: number, l: string) => agree(locale, v, l)
  const numbers = [
    { v: items.length, l: count(items.length, n.cases) },
    { v: LOCALES.length, l: n.langs },
    { v: THEMES.length, l: n.themes },
    { v: CAST_COUNT, l: count(CAST_COUNT, n.casts) },
    { v: pages, l: count(pages, n.pages) },
  ]
  const examples = EXAMPLES.map(({ slug, did }) => {
    const brief = getShowcase(locale, slug)?.brief
    const item = items.find((c) => c.slug === slug)
    if (!brief || !item) return null
    return { href: `${base}/cases/${slug}/`, title: item.title, text: did === undefined ? brief.task : brief.did[did] }
  })
  const counts = GROUPS.map((group) => ({ group, n: items.filter((c) => c.group === group).length }))

  // Заявка из кейса: услуги по направлениям кейса и готовая фраза «хочу такой же …»
  const likes = Object.fromEntries(
    all.map((c) => [
      c.slug,
      {
        codes: t.services.filter((s) => c.directions.includes(s.filter)).map((s) => s.code),
        text: t.case.order.want.replace('{x}', t.case.order.kinds[c.order]).replace('{title}', c.title),
      },
    ]),
  )

  return (
    <div lang={HTML_LANG[locale]}>
      <Hero
        t={t.hero}
        calm={t.nav.calm}
        locale={locale}
        works={CALM_WORKS.flatMap((slug) => {
          const c = items.find((x) => x.slug === slug)
          const media = c?.card ?? c?.thumb
          return c && media ? [{ href: `${base}/cases/${slug}/`, title: c.title, text: c.tagline, src: media.src }] : []
        })}
      />

      <section id="works" className={styles.section}>
        <div className="container">
          <SectionHeader
            index={sectionIndex('works')}
            copy={{ ...t.sections.works, aside: `${items.length} · ${t.sections.works.aside}` }}
          />
          <Works items={items} flows={flows} facts={facts} t={t.works} base={base} />
        </div>
      </section>

      <section id="services" className={styles.section}>
        <div className="container">
          <SectionHeader index={sectionIndex('services')} copy={t.sections.services} />
          <Services
            t={t.build}
            services={t.services}
            steps={t.process.steps}
            route={t.contact.brief.route}
            hello={t.contact.brief.hello}
            need={t.contact.brief.need}
          />
        </div>
      </section>

      <section id="process" className={styles.section}>
        <div className="container">
          <SectionHeader index={sectionIndex('process')} copy={t.sections.process} />
          <Process t={t.process} examples={examples} />
        </div>
      </section>

      <section id="system" className={styles.section}>
        <div className="container">
          <SectionHeader index={sectionIndex('system')} copy={t.sections.system} />
          <System t={t.system} themes={{ label: t.nav.theme, labels: t.nav.themes }} numbers={numbers} />
        </div>
      </section>

      <section id="principles" className={styles.section}>
        <div className="container">
          <SectionHeader index={sectionIndex('principles')} copy={t.sections.principles} />
          <Principles items={t.principles} />
        </div>
      </section>

      <section id="about" className={styles.section}>
        <div className="container">
          <SectionHeader index={sectionIndex('about')} copy={t.sections.about} />
          <About t={{ ...t.about, sources: { ...t.about.sources, title: agree(locale, items.length, t.about.sources.title) } }} where={t.works.where} counts={counts} />
        </div>
      </section>

      <section id="contact" className={styles.section}>
        <div className="container">
          <Contact
            t={t.contact}
            label={t.sections.contact.label}
            services={t.services}
            steps={t.process.steps}
            likes={likes}
          />
        </div>
      </section>
    </div>
  )
}
