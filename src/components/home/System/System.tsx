import type { Dict } from '@/i18n/dict'
import { Reveal } from '@/components/ui/Reveal'
import { ThemeSwitch } from '@/components/layout/ThemeSwitch'
import { features } from '@/content/site'
import { Sandbox } from './Sandbox'
import styles from './System.module.css'

type Props = {
  t: Dict['system']
  /** Подписи переключателя тем — те же, что в шапке */
  themes: { label: string; labels: Dict['nav']['themes'] }
}

/**
 * Дизайн-система этого сайта в действии: пара фраз и переключатель тем.
 * Отдельных образцов нет — от переключения меняется вся страница
 */
export function System({ t, themes }: Props) {
  return (
    <>
      <Reveal className={styles.introRow}>
        <p className={styles.intro}>{t.intro}</p>
        <div className={styles.try}>
          <span className={styles.label}>{t.tryTheme}</span>
          <ThemeSwitch full label={themes.label} labels={themes.labels} />
        </div>
      </Reveal>

      {features.sandbox && <Sandbox t={t.sandbox} themeLabels={themes.labels} copied={t.copied} />}
    </>
  )
}
