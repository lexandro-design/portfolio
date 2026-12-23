'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { asset } from '@/lib/asset'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'
import { loadWorld } from './depth'
import styles from './World.module.css'

/** Сколько кадра видно: запас по краям, чтобы при сдвиге не открылась кромка. То же число в стилях у постера */
const ZOOM = 1.05

/** Точек по ширине в ролике вырезанной сцены: она видна целиком, без запаса, за кромкой пусто */
const FULL = 2048

type Props = { src: string; focus?: number; /** Сцена вырезана: фон прозрачный, его даёт тема */ cut?: boolean; label: string }

/**
 * Снятая в 3D сцена с настоящим объёмом. В ролике под цветом лежит карта глубины:
 * шейдер сдвигает ближнее сильнее дальнего, и сцена поворачивается за курсором
 * плавно на любой частоте экрана. Без WebGL, автозапуска или движения стоит первый кадр
 */
export function World({ src, focus = 0.5, cut, label }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const still = useReduced()

  useEffect(() => {
    const el = canvas.current
    const film = video.current
    if (!el || !film || still || stillMotion()) return
    const draw = loadWorld(el, cut)
    if (!draw) return
    const stop = new AbortController()
    const { signal } = stop
    const hover = matchMedia('(hover: hover)').matches
    // На широком окне холст с запасом против ступенек на краях, но не больше самого ролика
    const dense = (css: number) => (innerWidth < 1024 ? Math.min(2.5, devicePixelRatio) : cut ? Math.max(1, Math.min(2, FULL / css)) : Math.min(2, devicePixelRatio))
    let raf = 0
    let seen = false
    let lost = false
    let shown = false
    let last = 0
    let time = 0
    let frame = -1
    let near = false
    let [tx, ty, x, y] = [0, 0, 0, 0]
    let [w, h] = [0, 0]

    const tick = (now: number) => {
      raf = 0
      if (!seen || lost) return
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
      last = now
      time += dt
      const k = 1 - Math.exp(-dt * 5)
      // Без курсора камера сама медленно плывёт
      x += ((near ? tx : Math.sin(time * 0.6) * 0.55) - x) * k
      y += ((near ? ty : Math.sin(time * 0.43) * 0.3) - y) * k
      if (film.readyState < 2 || !w) return
      const fresh = film.currentTime !== frame
      frame = film.currentTime
      draw(fresh ? film : null, x, y, { w, h, focus, zoom: cut ? 1 : ZOOM })
      if (!shown) {
        shown = true
        setReady(true)
      }
    }

    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting
        if (seen) {
          if (!film.src) film.src = asset(`${src}/hero${innerWidth < 1024 ? '-sm' : ''}.mp4`)
          film.play().catch(() => {})
          last = 0
          if (!raf) raf = requestAnimationFrame(tick)
        } else film.pause()
      },
      { rootMargin: '100px 0px' },
    )
    io.observe(el)
    const ro = new ResizeObserver(([e]) => {
      const dpr = dense(e.contentRect.width)
      w = Math.round(e.contentRect.width * dpr)
      h = Math.round(e.contentRect.height * dpr)
    })
    ro.observe(el)
    if (hover) {
      addEventListener(
        'pointermove',
        (e) => {
          tx = (e.clientX / innerWidth) * 2 - 1
          ty = (e.clientY / innerHeight) * 2 - 1
          near = true
        },
        { passive: true, signal },
      )
      document.documentElement.addEventListener('pointerleave', () => (near = false), { signal })
    }
    el.addEventListener(
      'webglcontextlost',
      () => {
        lost = true
        setReady(false)
      },
      { signal },
    )

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      film.pause()
      setReady(false)
    }
  }, [src, focus, cut, still])

  return (
    <div className={styles.root} data-ready={ready || undefined} data-cut={cut || undefined} style={{ '--focus': `${focus * 100}%` } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img className={styles.poster} src={asset(`${src}/hero.webp`)} alt={label} width={cut ? 2048 : 1536} height={cut ? 1440 : 1080} decoding="async" fetchPriority="high" />
      <video ref={video} className={styles.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
    </div>
  )
}
