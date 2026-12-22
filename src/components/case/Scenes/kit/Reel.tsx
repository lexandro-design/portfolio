'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { asset } from '@/lib/asset'
import styles from './Reel.module.css'

const PHONE = '(max-width: 767px)'

const subscribe = (cb: () => void) => {
  const mq = matchMedia(PHONE)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function Clip({ src, still, rate, on, run }: { src: string; still: number; rate: number; on: boolean; run: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!on) {
      v.pause()
      return
    }
    // Прыжок на шаг, который ещё не загружен: перемотка сработает только после метаданных
    const start = () => {
      v.playbackRate = rate
      v.currentTime = run ? 0 : still
      if (run) void v.play().catch(() => {})
      else v.pause()
    }
    if (v.readyState >= 1) start()
    else v.addEventListener('loadedmetadata', start, { once: true })
    return () => v.removeEventListener('loadedmetadata', start)
  }, [on, run, still, rate])
  return <video ref={ref} className={styles.film} src={src} data-on={on || undefined} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
}

type Props = {
  /** Папка роликов: s0.mp4… и s0-sm.mp4… для телефона, idle.webp лежит под ними */
  base: string
  /** Кадр каждого ролика для паузы, где устройство уже работает, с */
  stills: number[]
  rates?: number[]
  step: number
  run: boolean
  className?: string
  /** На телефоне картинка шире экрана и едет к нужному месту: сдвиги задаёт сцена */
  pan?: string
}

/**
 * 3D-устройство роликами: у каждого шага свой, конец одного совпадает с началом следующего,
 * поэтому стыка не видно, а с итога на начало прошлый кадр гаснет поверх.
 * Соседние ролики грузятся заранее
 */
export function Reel({ base, stills, rates, step, run, className, pan }: Props) {
  const phone = useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false)
  const n = stills.length
  return (
    <div className={className} data-pan={pan}>
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img className={styles.film} src={asset(`${base}/idle.webp`)} alt="" width={1600} height={900} decoding="async" data-on />
      {[(step + n - 1) % n, step, (step + 1) % n].map((i) => (
        <Clip key={`${i}${phone}`} src={asset(`${base}/s${i}${phone ? '-sm' : ''}.mp4`)} still={stills[i]} rate={rates?.[i] ?? 1} on={i === step} run={run} />
      ))}
    </div>
  )
}
