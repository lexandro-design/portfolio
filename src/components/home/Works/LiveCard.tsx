'use client'

import { useEffect, useRef } from 'react'
import { asset } from '@/lib/asset'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'
import styles from './LiveCard.module.css'

/** Уже этого картинка стоит в строке списка: движения там не разглядеть */
const SMALL = 140

/** До скольких точек экрана хватает малого ролика (724 px). Большой там ужимался бы больше чем вдвое, и края шли бы ступеньками */
const FINE = 610

const onSteel = (src: string) => src.replace('.mp4', '-steel.mp4')

/** Вернуть плитке картинку: спокойный вид включили, пока ролик играл */
const rewind = (video: HTMLVideoElement) => {
  delete video.dataset.on
  video.pause()
  if (video.src) video.currentTime = 0
}

/** Тот же первый кадр на металлическом листе. Виден только в теме «Металл», в остальных браузер его не качает */
export function SteelTile({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет
  return <img className={styles.steel} src={asset(onSteel(src).replace('.mp4', '.jpg'))} alt="" loading="lazy" decoding="async" />
}

/**
 * Живое превью поверх картинки плитки. С мышью оживает при наведении на плитку,
 * на сенсорном экране пока плитка видна. До этого ролик не качается вовсе
 */
export function LiveCard({ src, steel }: { src: string; steel?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useReduced()

  useEffect(() => {
    const video = ref.current
    const link = video?.closest('a')
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!video || !link || saver || still) return
    const stop = new AbortController()
    const { signal } = stop
    let rest = 0

    const play = () => {
      if (stillMotion() || video.clientWidth < SMALL) return
      clearTimeout(rest)
      const base = steel && document.documentElement.dataset.theme === 'steel' ? onSteel(src) : src
      const file = asset(video.clientWidth * devicePixelRatio > FINE ? base : base.replace('.mp4', '-sm.mp4'))
      if (video.getAttribute('src') !== file) video.src = file
      video.play().catch(() => {})
    }
    // Первый кадр ролика и есть картинка плитки: на старте подмены не видно. Уходя, ролик
    // сначала гаснет и только потом перематывается, скачка назад тоже нет
    const pause = () => {
      delete video.dataset.on
      clearTimeout(rest)
      rest = window.setTimeout(() => {
        video.pause()
        if (video.src) video.currentTime = 0
      }, 450)
    }
    video.addEventListener('playing', () => (video.dataset.on = ''), { signal })

    if (matchMedia('(hover: hover)').matches) {
      link.addEventListener('pointerenter', play, { signal })
      link.addEventListener('pointerleave', pause, { signal })
      link.addEventListener('focus', () => link.matches(':focus-visible') && play(), { signal })
      link.addEventListener('blur', pause, { signal })
      return () => {
        stop.abort()
        clearTimeout(rest)
        rewind(video)
      }
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.6 })
    io.observe(video)
    return () => {
      stop.abort()
      clearTimeout(rest)
      io.disconnect()
      rewind(video)
    }
  }, [src, steel, still])

  return (
    <>
      {steel && <SteelTile src={src} />}
      <video ref={ref} className={styles.live} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    </>
  )
}
