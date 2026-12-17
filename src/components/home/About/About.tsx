import type { Case } from '@/content/cases'
import type { Dict } from '@/i18n/dict'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { asset } from '@/lib/asset'
import { Sources } from './Sources'
import styles from './About.module.css'

type Props = {
  t: Dict['about']
  where: Dict['works']['where']
  counts: { group: Case['group']; n: number }[]
}

/** Обо мне: подход крупным текстом слева, опыт строками справа */
export function About({ t, where, counts }: Props) {
  return (
    <>
    <div className={styles.grid}>
      <Reveal className={styles.text}>
        <p className={styles.lead}>{t.lead}</p>
        {t.text.map((p) => (
          <p key={p.slice(0, 24)} className={styles.p}>
            {p}
          </p>
        ))}
      </Reveal>

      <div className={styles.side}>
        <ol className={styles.timeline}>
          {t.timeline.map((row, i) => (
            <Reveal as="li" key={row.title} className={styles.row} delay={i * 80}>
              <span className={styles.when}>{row.when}</span>
              <div>
                <h3 className={styles.title}>{row.title}</h3>
                <p className={styles.p}>{row.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        {t.cv.file && (
          <Button
            href={asset(t.cv.file)}
            download={t.cv.file.split('/').pop()}
            variant="ghost"
            arrow={false}
          >
            {t.cv.label}
          </Button>
        )}
      </div>
    </div>
    <Sources t={t.sources} labels={where} counts={counts} facts={t.facts} />
    </>
  )
}
