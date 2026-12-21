'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { asset } from '@/lib/asset'
import styles from './Scene.module.css'

/** На паузе ролик стоит на кадре, где станция уже работает, с */
const STILL = [1.4, 1.58, 1.58, 1.58, 1.58, 3.9, 2.6]
/** Передача менеджеру идёт медленнее: три поездки подряд иначе не прочитать */
const RATE = [1, 1, 1, 1, 1, 0.75, 1]
const PHONE = '(max-width: 767px)'

const subscribe = (cb: () => void) => {
  const mq = matchMedia(PHONE)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function Clip({ src, at, on, run }: { src: string; at: number; on: boolean; run: boolean }) {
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
      v.playbackRate = RATE[at]
      v.currentTime = run ? 0 : STILL[at]
      if (run) void v.play().catch(() => {})
      else v.pause()
    }
    if (v.readyState >= 1) start()
    else v.addEventListener('loadedmetadata', start, { once: true })
    return () => v.removeEventListener('loadedmetadata', start)
  }, [on, run, at])
  return <video ref={ref} className={styles.film} src={src} data-on={on || undefined} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
}

/**
 * 3D-склад роликами: у каждого шага свой. Все начинаются и кончаются пустой лентой,
 * поэтому стыка не видно, а с итога на начало прошлый кадр гаснет поверх. Следующий ролик грузится заранее, под ними лежит кадр пустого склада.
 * На телефоне картинка шире экрана и едет к нужной станции (pan)
 */
export function Film({ step, run, pan }: { step: number; run: boolean; pan: string }) {
  const phone = useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false)
  const n = STILL.length
  return (
    <div className={styles.reel} data-pan={pan}>
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img className={styles.film} src={asset('/cases/food-assistants/3d/idle.webp')} alt="" width={1600} height={900} decoding="async" data-on />
      {[(step + n - 1) % n, step, (step + 1) % n].map((i) => (
        <Clip key={`${i}${phone}`} src={asset(`/cases/food-assistants/3d/s${i}${phone ? '-sm' : ''}.mp4`)} at={i} on={i === step} run={run} />
      ))}
    </div>
  )
}
