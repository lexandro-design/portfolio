'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import type { Play } from './usePlay'
import styles from './Controls.module.css'

type Labels = { play: string; pause: string; step: string; prev?: string; next?: string }

const clock = (ms: number) => {
  const s = Math.round(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * На телефоне демо занимает несколько экранов, и панель уезжает от того, что она меняет.
 * Говорит, когда показать её копию внизу: демо пролистано внутрь, а самой панели не видно
 */
function useFloat(ref: RefObject<HTMLDivElement | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const panel = ref.current
    const scene = panel?.closest('header')
    if (!panel || !scene) return
    const phone = window.matchMedia('(max-width: 767px)')
    // Демо кончается там, где после панели начинаются факты кейса или блок задачи
    const end = [scene.querySelector('dl[class*="facts"]'), scene.querySelector(':scope > .container ~ *')].find(
      (el) => el && panel.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
    )
    let frame = 0
    const check = () => {
      frame = 0
      const h = window.innerHeight
      const p = panel.getBoundingClientRect()
      const s = scene.getBoundingClientRect()
      const away = p.bottom < 64 || p.top > h
      const bottom = end ? end.getBoundingClientRect().top : s.bottom
      setOn(phone.matches && away && s.top < -h * 0.5 && bottom > h * 0.75)
    }
    const plan = () => {
      frame ||= requestAnimationFrame(check)
    }
    plan()
    window.addEventListener('scroll', plan, { passive: true })
    window.addEventListener('resize', plan)
    return () => {
      window.removeEventListener('scroll', plan)
      window.removeEventListener('resize', plan)
      cancelAnimationFrame(frame)
    }
  }, [ref])
  return on
}

/**
 * Панель сцены: стрелки, пауза, шкала по шагам и время. Одна на все сцены,
 * чтобы управление читалось одинаково, какой бы ни была сама сцена
 */
export function Controls({ play, t, className }: { play: Play; t: Labels; className?: string }) {
  const slot = useRef<HTMLDivElement>(null)
  const float = useFloat(slot)
  const { step, last, spans, stopped, playing, go, toggle } = play
  const total = spans.reduce((s, b) => s + b, 0)
  const passed = spans.slice(0, step).reduce((s, b) => s + b, 0)
  const buttons = (
    <>
      <button type="button" className={styles.ctl} onClick={() => go(step - 1)} aria-label={t.prev ?? '←'} disabled={step === 0}>
        ←
      </button>
      <button type="button" className={styles.ctl} onClick={toggle} aria-label={stopped ? t.play : t.pause} data-wide>
        {stopped ? '▶' : '❙❙'}
      </button>
      <button type="button" className={styles.ctl} onClick={() => go(step + 1)} aria-label={t.next ?? '→'} disabled={step === last}>
        →
      </button>
      <ol className={styles.track}>
        {spans.map((ms, i) => (
          <li key={i} style={{ flexGrow: ms }}>
            <button
              type="button"
              aria-label={`${t.step} ${i + 1}`}
              aria-current={i === step || undefined}
              data-done={i < step || undefined}
              onClick={() => go(i)}
            >
              <i key={i === step ? `${step}-${stopped}` : undefined} data-run={(i === step && playing) || undefined} style={{ animationDuration: `${ms}ms` }} />
            </button>
          </li>
        ))}
      </ol>
      <span className={styles.time}>
        {clock(passed)} / {clock(total)}
      </span>
    </>
  )
  return (
    <>
      <div ref={slot} className={[styles.controls, className].filter(Boolean).join(' ')}>
        {buttons}
      </div>
      {float && createPortal(<div className={`${styles.controls} ${styles.float}`}>{buttons}</div>, document.body)}
    </>
  )
}
