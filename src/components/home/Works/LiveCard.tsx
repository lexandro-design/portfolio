'use client'

import { useEffect, useRef } from 'react'
import { asset } from '@/lib/asset'
import { stillMotion } from '@/lib/still'
import styles from './LiveCard.module.css'

/** Уже этого картинка стоит в строке списка: движения там не разглядеть */
const SMALL = 140

/**
 * Живое превью поверх картинки плитки. С мышью оживает при наведении на плитку,
 * на сенсорном экране пока плитка видна. До этого ролик не качается вовсе
 */
export function LiveCard({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    const link = video?.closest('a')
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!video || !link || saver) return
    const stop = new AbortController()
    const { signal } = stop
    let rest = 0

    const play = () => {
      if (stillMotion() || video.clientWidth < SMALL) return
      clearTimeout(rest)
      if (!video.src) video.src = asset(src)
      video.play().catch(() => {})
    }
    // Сначала гаснет, потом перематывается: скачка к первому кадру не видно
    const pause = () => {
      delete video.dataset.on
      clearTimeout(rest)
      rest = window.setTimeout(() => {
        video.pause()
        if (video.src) video.currentTime = 0
      }, 350)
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
      }
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.6 })
    io.observe(video)
    return () => {
      stop.abort()
      clearTimeout(rest)
      io.disconnect()
    }
  }, [src])

  return <video ref={ref} className={styles.live} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
}
