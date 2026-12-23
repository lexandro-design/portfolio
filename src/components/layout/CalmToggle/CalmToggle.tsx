'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { DEFAULT_THEME, features } from '@/content/site'
import type { Dict } from '@/i18n/dict'
import { readTheme, subscribeTheme, toggleCalm } from '../ThemeSwitch/ThemeSwitch'
import styles from './CalmToggle.module.css'

type Props = {
  t: Dict['nav']['calm']
  /** nav: кнопка в шапке, hero: строка под кнопками первого экрана, menu: пункт меню */
  place: 'nav' | 'hero' | 'menu'
}

/** Включает спокойный вид и возвращает обычный. Название говорит, что изменится, а не для кого это */
export function CalmToggle({ t, place }: Props) {
  const calm = useSyncExternalStore(subscribeTheme, () => readTheme() === 'calm', () => DEFAULT_THEME === 'calm')
  // Подпись в шапке прячется, пока на экране та же кнопка первого экрана (#770: на главной стояли две одинаковые)
  const [twin, setTwin] = useState(false)
  useEffect(() => {
    if (place !== 'nav') return
    const hero = document.querySelector(`.${styles.toggle}[data-place='hero']`)
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setTwin(e.isIntersecting))
    io.observe(hero)
    return () => io.disconnect()
  }, [place])
  if (!features.calm) return null

  return (
    <button type="button" className={styles.toggle} data-place={place} data-twin={twin || undefined} title={calm ? undefined : t.hint} onClick={toggleCalm}>
      {/* Не три полоски: на телефоне значок путали с меню */}
      <span className={styles.icon} aria-hidden="true">
        Aa
      </span>
      <span className={styles.name}>{calm ? t.off : t.on}</span>
      {place === 'hero' && !calm && <span className={styles.hint}>{t.hint}</span>}
    </button>
  )
}
