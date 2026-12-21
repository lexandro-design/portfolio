import type { Case } from '@/content/cases'
import type { Cast as CastData } from '@/content/casts'
import type { Pace } from '@/content/pace'
import type { Block, Showcase as Data } from '@/content/showcase'
import type { Dict } from '@/i18n/dict'
import { Reveal } from '@/components/ui/Reveal'
import { Board } from './kinds/Board'
import { Browse } from './kinds/Browse'
import { Cards } from './kinds/Cards'
import { Cast } from './kinds/Cast/Cast'
import { Compare } from './kinds/Compare'
import { Console } from './kinds/Console'
import { Deck } from './kinds/Deck'
import { Diff } from './kinds/Diff'
import { Frames } from './kinds/Frames'
import { Fusion } from './kinds/Fusion'
import { Notify } from './kinds/Notify'
import { Queue } from './kinds/Queue'
import { Reel } from './kinds/Reel'
import { Sort } from './kinds/Sort'
import { Speed } from './kinds/Speed'
import { Steps } from './kinds/Steps'
import { Timeline } from './kinds/Timeline'
import { Trace } from './kinds/Trace'
import { Transcript } from './kinds/Transcript'
import { Voice } from './kinds/Voice'
import { Wide } from './kinds/Wide'
import styles from './Showcase.module.css'

const pad = (n: number) => String(n).padStart(2, '0')

type T = Dict['case']['show']

/** Подсказка над блоком: как с ним обращаться. У демо ботов — пометка «пример» */
const hint = (b: Block, t: T) => {
  switch (b.kind) {
    case 'browse':
      return t.hint.browse
    case 'compare':
      return b.side ? null : t.hint.compare
    case 'steps':
      return t.hint.steps
    case 'deck':
      return t.hint.deck
    case 'reel':
      return b.items.length > 1 ? t.hint.reel : null
    case 'console':
      return t.hint.console
    case 'wide':
    case 'speed':
    case 'frames':
      return null
    default:
      return t.example
  }
}

function Kind({ block: b, shots, t }: { block: Block; shots: Case['shots']; t: T }) {
  switch (b.kind) {
    case 'browse':
      return <Browse pages={b.pages} shots={shots} />
    case 'compare':
      return <Compare block={b} shots={shots} drag={t.drag} />
    case 'steps':
      return <Steps steps={b.steps} shots={shots} />
    case 'deck':
      return <Deck cards={b.cards} shots={shots} labels={{ prev: t.prev, next: t.next }} />
    case 'reel':
      return <Reel items={b.items} shots={shots} />
    case 'wide':
      return <Wide shot={shots[b.shot]} />
    case 'voice':
      return <Voice lines={b.lines} />
    case 'board':
      return <Board block={b} />
    case 'console':
      return <Console block={b} />
    case 'transcript':
      return <Transcript block={b} labels={t.tracks} />
    case 'sort':
      return <Sort block={b} incoming={t.incoming} />
    case 'queue':
      return <Queue block={b} />
    case 'trace':
      return <Trace block={b} />
    case 'fusion':
      return <Fusion block={b} />
    case 'notify':
      return <Notify block={b} />
    case 'timeline':
      return <Timeline block={b} />
    case 'cards':
      return <Cards block={b} />
    case 'diff':
      return <Diff block={b} />
    case 'speed':
      return <Speed rows={b.rows} />
    case 'frames':
      return <Frames block={b} shots={shots} />
  }
}

/** Демо, которым тесно в узкой колонке: им — сцена на всю ширину, текст строкой над ними */
const STAGE = new Set<Block['kind']>(['browse', 'compare', 'steps', 'deck', 'reel', 'wide', 'board', 'transcript', 'sort', 'frames'])

/** Единственная глава этих демо стоит зеркально: текст справа, демо слева */
const MIRROR = new Set<Block['kind']>(['notify', 'console', 'timeline', 'cards', 'diff'])

/** Якорь главы: на него ведут оглавление в шапке и рельс глав сбоку */
export const chapterId = (i: number) => `ch-${i + 1}`

/**
 * Раскрытие кейса главами. У главы номер, заголовок, пояснение из текста
 * кейса (поле section) и живое демо. Узкие демо (бот, пульт, поиск) стоят
 * справа, текст слева прилипает к экрану, пока демо крутится; широкие —
 * сайт, шторка, сценарий — сценой на всю ширину. Так страница одна
 * история, а не «блоки сверху, старый текст снизу».
 * Подача меняет порядок: у витрины первая глава идёт до блока «Коротко»,
 * работа в ней стоит над словами; чётные главы зеркалятся; у единственной
 * главы нет номера, считать нечего
 */
export function Showcase({
  data,
  item,
  t,
  pace,
  part,
  from,
  cast,
}: {
  data: Data
  item: Case
  t: T
  pace: Pace
  /** Запись экрана заменяет демо первой главы */
  cast?: CastData | null
  part: 'all' | 'lead' | 'rest'
  /** Сколько первых глав не показано вовсе */
  from?: number
}) {
  // Первую главу заменила сцена в шапке: счёт начинается со следующей, а не с «02»
  const skip = part === 'rest' && from ? from : 0
  const total = data.blocks.length - skip
  const solo = total === 1
  return (
    <>
      {data.blocks.map((b, i) => {
        if ((part === 'lead' && i > 0) || (part === 'rest' && i === 0)) return null
        const lead = pace === 'show' && i === 0
        const flip = solo ? MIRROR.has(b.kind) : i % 2 === 1
        const h = hint(b, t)
        const text = b.section === undefined ? undefined : item.sections[b.section]
        const screen = i === 0 ? cast : null
        const layout = screen || STAGE.has(b.kind) || !text ? 'stage' : 'side'
        return (
          <section
            key={b.title + i}
            id={chapterId(i)}
            className={styles.block}
            data-kind={b.kind}
            data-layout={layout}
            data-lead={lead || undefined}
            data-flip={flip || undefined}
          >
            <div className="container">
              <div className={styles.chapter}>
                <Reveal className={styles.head}>
                  <div className={styles.headText}>
                    {!solo && !lead && (
                      <span className={styles.n} aria-hidden="true">
                        {pad(i + 1 - skip)}
                      </span>
                    )}
                    {solo ? (
                      h && <span className={styles.label}>{h}</span>
                    ) : (
                      <span className={styles.label}>
                        {pad(i + 1 - skip)} / {pad(total)}
                        {h && <span className={styles.hint}> · {h}</span>}
                      </span>
                    )}
                    <h2 className={styles.title}>{b.title}</h2>
                  </div>
                  {text && (
                    <div className={styles.text}>
                      {text.body.map((p) => (
                        <p key={p.slice(0, 32)}>{p}</p>
                      ))}
                    </div>
                  )}
                </Reveal>
                <Reveal className={styles.demo} delay={120}>
                  {screen ? (
                    <Cast cast={screen} t={{ ...t.cast, prev: t.prev, next: t.next }} />
                  ) : (
                    <Kind block={b} shots={item.shots} t={t} />
                  )}
                </Reveal>
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}
