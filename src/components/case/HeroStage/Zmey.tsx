'use client'

import { useEffect, useRef, useState } from 'react'
import { asset } from '@/lib/asset'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'
import { loadZmey, type Pose } from './model'
import styles from './Zmey.module.css'

const REST = (-28 * Math.PI) / 180
/** Высота сцены в единицах модели и запас холста под ней, px */
const HIGH = 4.75
const SPILL = 80
/** Рык: вдох, залп, возврат, с */
const ROAR = 2.1

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Змей Горыныч из игры, живая 3D-модель: дышит, поворачивается и смотрит
 * тремя головами за курсором, по нажатию дышит огнём. Пока модель грузится
 * или браузер её не тянет, на том же месте стоит её же кадр
 */
export function Zmey({ src, poster, label, hint }: { src: string; poster: string; label: string; hint: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const roarAt = useRef(-1)
  const [ready, setReady] = useState(false)
  const reduced = useReduced()
  /** Замирает или оживает без перезагрузки модели: эффект ниже ставит сюда свою функцию */
  const motion = useRef<(on: boolean) => void>(null)

  useEffect(() => motion.current?.(!reduced), [reduced])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const stop = new AbortController()
    const { signal } = stop
    let still = stillMotion()
    const hover = matchMedia('(hover: hover)').matches
    let raf = 0
    let first = 0
    let seen = true
    let draw: Awaited<ReturnType<typeof loadZmey>> = null
    let tx = 0
    let ty = 0
    let near = false
    let last = 0
    let time = 0
    const p: Pose = { t: 0, yaw: REST, look: [0, 0], roar: 0, inhale: 0, fire: 0, frame: 0 }

    const paint = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      const dpr = Math.min(2, devicePixelRatio)
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr)
        el.height = Math.round(h * dpr)
      }
      // Холст ниже сцены на SPILL: огонь долетает до земли и не режется краем. Сдвиги те же, что у постера в стилях
      const unit = HIGH / (h - SPILL)
      draw?.(p, { w: w * unit, h: h * unit, x: innerWidth < 1024 ? -0.15 : Math.min(0.6, (w * unit) / 2 - 2.6), z: 1.98 - (SPILL * unit) / 2 })
    }

    const tick = (now: number) => {
      raf = 0
      if (!seen || signal.aborted) return
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0)
      last = now
      time += dt
      if (roarAt.current === 0) roarAt.current = time
      const r = roarAt.current > 0 ? time - roarAt.current : ROAR
      if (r >= ROAR) roarAt.current = -1
      const busy = r < ROAR
      p.t = (time * 2 * Math.PI) / 2.6
      p.inhale = smooth(0, 0.5, r) * (1 - smooth(0.56, 0.72, r))
      p.roar = smooth(0.56, 0.74, r) * (1 - smooth(1.45, 2.05, r))
      p.fire = smooth(0.62, 0.8, r) * (1 - smooth(1.25, 1.5, r))
      p.frame = Math.floor(r * 20)
      // Огонь снят под один ракурс: на время залпа Змей поворачивается в него
      const sway = hover && near ? 0 : Math.sin(time * 0.55) * 0.2
      const yaw = busy ? REST : near ? REST + 0.24 + tx * 0.62 : REST + sway
      const k = 1 - Math.exp(-dt * (busy ? 9 : 4.5))
      p.yaw += (yaw - p.yaw) * k
      p.look[0] += ((busy ? 0 : near ? tx : sway * 2) - p.look[0]) * k
      p.look[1] += ((busy || !near ? 0 : ty) - p.look[1]) * k
      paint()
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      if (!raf && draw && !still) {
        last = 0
        raf = requestAnimationFrame(tick)
      }
    }

    motion.current = (on) => {
      still = !on
      if (on) return run()
      cancelAnimationFrame(raf)
      clearTimeout(first)
      raf = 0
      roarAt.current = -1
      // Покой: тот же кадр, что и при открытии без движения
      Object.assign(p, { t: 0, yaw: REST, look: [0, 0], roar: 0, inhale: 0, fire: 0, frame: 0 })
      if (draw) paint()
    }

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) run()
    })
    io.observe(el)
    const ro = new ResizeObserver(() => draw && paint())
    ro.observe(el)
    if (hover)
      addEventListener(
        'pointermove',
        (e) => {
          const b = el.getBoundingClientRect()
          tx = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width * 0.6) / (innerWidth * 0.5)))
          ty = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height * 0.4) / (innerHeight * 0.5)))
          near = true
        },
        { passive: true, signal },
      )
    document.documentElement.addEventListener('pointerleave', () => (near = false), { signal })
    el.addEventListener('webglcontextlost', () => setReady(false), { signal })

    loadZmey(el, asset(src), signal)
      .then((d) => {
        if (!d || signal.aborted) return
        draw = d
        paint()
        setReady(true)
        run()
        // Один раз показывает, что умеет
        if (!still) first = window.setTimeout(() => (roarAt.current = 0), 1400)
      })
      .catch(() => {})

    return () => {
      motion.current = null
      stop.abort()
      cancelAnimationFrame(raf)
      clearTimeout(first)
      io.disconnect()
      ro.disconnect()
    }
  }, [src])

  return (
    <div className={styles.root} data-ready={ready || undefined}>
      <i className={styles.ground} aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img className={styles.poster} src={asset(poster)} alt={label} width={1200} height={1200} decoding="async" fetchPriority="high" />
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <button
        type="button"
        className={styles.hit}
        onClick={() => {
          if (roarAt.current < 0 && !stillMotion()) roarAt.current = 0
        }}
      >
        <span>{hint}</span>
      </button>
    </div>
  )
}
