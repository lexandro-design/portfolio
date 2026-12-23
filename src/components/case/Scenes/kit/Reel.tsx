'use client'

import { useEffect, useRef, useState } from 'react'
import { asset } from '@/lib/asset'
import styles from './Reel.module.css'

const PHONE = '(max-width: 767px)'

/** Файл по ширине блока в физических пикселях: 1280, 1600 или 2560. Телефону крупный не нужен */
type Size = '-sm' | '' | '-lg'
const pick = (el: HTMLElement): Size => {
  const px = el.clientWidth * devicePixelRatio
  if (px <= 1344) return '-sm'
  return px <= 1680 || matchMedia(PHONE).matches ? '' : '-lg'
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
  /** Папка роликов: s0-sm.mp4, s0.mp4, s0-lg.mp4 (1280, 1600, 2560) и так далее, idle.webp и idle-lg.webp лежат под ними */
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
  const box = useRef<HTMLDivElement>(null)
  // До замера роликов нет, виден idle: иначе сначала грузился бы один размер, потом другой
  const [size, setSize] = useState<Size | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => el.clientWidth && setSize(pick(el)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const n = stills.length
  // По номеру, а не по очереди: на переходе к началу последний ролик лежит выше первого и гаснет поверх него
  const near = size === null ? [] : [(step + n - 1) % n, step, (step + 1) % n].sort((a, b) => a - b)
  return (
    <div ref={box} className={className} data-pan={pan}>
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img className={styles.film} src={asset(`${base}/idle.webp`)} srcSet={`${asset(`${base}/idle.webp`)} 1600w, ${asset(`${base}/idle-lg.webp`)} 2560w`} sizes="(max-width: 767px) 100vw, 70vw" alt="" width={1600} height={900} decoding="async" data-on />
      {near.map((i) => (
        <Clip key={`${i}${size}`} src={asset(`${base}/s${i}${size}.mp4`)} still={stills[i]} rate={rates?.[i] ?? 1} on={i === step} run={run} />
      ))}
    </div>
  )
}
