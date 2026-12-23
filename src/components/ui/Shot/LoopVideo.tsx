'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'

type Props = {
  src: string
  /** Файл @2x: берётся, если ролик в физических пикселях шире width */
  src2x?: string
  poster: string
  width: number
  height: number
  className?: string
  style?: CSSProperties
  label: string
  screen?: 'wide' | 'narrow'
  /** Шапка кейса: грузится сразу, а не по прокрутке */
  eager?: boolean
}

/**
 * Беззвучная петля, которая грузится и играет, только пока видна на экране.
 * На главной таких дюжина: без этого телефон качал бы все сразу. Пока видео
 * не началось и при prefers-reduced-motion виден постер — первый кадр
 */
export function LoopVideo({ src, src2x, poster, width, height, className, style, label, screen, eager }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useReduced()

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // stillMotion() нужен сверх still: на гидратации хук ещё отвечает «движение есть»
    if (still || stillMotion()) {
      // Режим включили на открытой странице: ролик снимаем, возвращается постер
      if (video.getAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.src) {
            // Ролик с object-fit: cover бывает шире своего блока: считаем по обеим сторонам
            const wide = Math.max(video.clientWidth, (video.clientHeight * width) / height)
            video.src = src2x && wide * devicePixelRatio > width * 1.05 ? src2x : src
          }
          video.play().catch(() => {})
        } else video.pause()
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [src, src2x, width, height, still])

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      width={width}
      height={height}
      style={style}
      aria-label={label}
      data-screen={screen}
      muted
      loop
      playsInline
      preload={eager ? 'auto' : 'none'}
    />
  )
}
