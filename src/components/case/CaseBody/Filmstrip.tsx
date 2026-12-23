'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Case } from '@/content/cases'
import { Arrow } from '@/components/ui/Arrow'
import { Shot } from '@/components/ui/Shot'
import styles from './CaseBody.module.css'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Все экраны кейса одной лентой вбок: кадры одной высоты, ширина по
 * пропорции, прокрутка колесом, свайпом и стрелками. Полный кадр — по клику (Lightbox)
 */
export function Filmstrip({
  shots,
  labels,
}: {
  shots: Case['shots']
  labels: { prev: string; next: string }
}) {
  const strip = useRef<HTMLDivElement>(null)
  // Кадры помещаются в ряд целиком — листать нечего, стрелок нет
  const [fits, setFits] = useState(false)
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const ro = new ResizeObserver(() => setFits(el.scrollWidth <= el.clientWidth + 4))
    ro.observe(el)
    for (const child of el.children) ro.observe(child)
    return () => ro.disconnect()
  }, [shots])
  const go = (dir: 1 | -1) => {
    const el = strip.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className={styles.film}>
      <div ref={strip} className={styles.strip}>
        {shots.map((shot, i) => (
          <figure
            key={shot.src}
            className={styles.figure}
            data-tall={shot.w / shot.h < 0.66 || undefined}
            style={{ '--ratio': `${shot.w} / ${shot.h}` } as CSSProperties}
          >
            <Shot shot={shot} className={styles.image} zoom />
            <figcaption className={styles.caption}>
              {pad(i + 1)} · {shot.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="container" hidden={fits}>
        <div className={styles.filmNav}>
          <button type="button" className={styles.filmBtn} onClick={() => go(-1)} aria-label={labels.prev}>
            <Arrow dir="left" />
          </button>
          <button type="button" className={styles.filmBtn} onClick={() => go(1)} aria-label={labels.next}>
            <Arrow />
          </button>
        </div>
      </div>
    </div>
  )
}
