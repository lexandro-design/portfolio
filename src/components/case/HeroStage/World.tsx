'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Scrub } from '@/content/stage'
import { asset } from '@/lib/asset'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'
import { loadWorld } from './depth'
import hand from './Scrub.module.css'
import styles from './World.module.css'

/** Сколько кадра видно: запас по краям, чтобы при сдвиге не открылась кромка. То же число в стилях у постера */
const ZOOM = 1.05

/** Точек по ширине в ролике вырезанной сцены: она видна целиком, без запаса, за кромкой пусто */
const FULL = 2048

type Props = {
  src: string
  focus?: number
  /** Сцена вырезана: фон прозрачный, его даёт тема */ cut?: boolean
  /** Сцену можно мотать рукой */ scrub?: Scrub
  hint?: string
  label: string
}

/** Остаток по кругу: петля не имеет начала */
const mod = (v: number, n: number) => ((v % n) + n) % n

/**
 * Снятая в 3D сцена с настоящим объёмом. В ролике под цветом лежит карта глубины:
 * шейдер сдвигает ближнее сильнее дальнего, и сцена поворачивается за курсором
 * плавно на любой частоте экрана. Без WebGL, автозапуска или движения стоит первый кадр
 */
export function World({ src, focus = 0.5, cut, scrub, hint, label }: Props) {
  const area = useRef<HTMLDivElement>(null)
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
    const dense = (css: number) =>
      innerWidth < 1024
        ? Math.min(2.5, devicePixelRatio)
        : cut
          ? Math.max(1, Math.min(2, FULL / css))
          : Math.min(2, devicePixelRatio)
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
    // Рука на сцене: want — секунда петли, к которой ролик едет. Пусто: играет сам
    const loop = 6
    const pad = area.current
    let want: number | null = null
    let grab: { x: number; from: number; id: number; moved: boolean } | null = null
    let rest = 0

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
      if (scrub && pad) {
        if (want !== null && !film.seeking && film.readyState >= 1) {
          const gap = mod(want - film.currentTime + loop / 2, loop) - loop / 2
          if (Math.abs(gap) > 0.012)
            film.currentTime = Math.min(
              loop - 0.02,
              mod(
                film.currentTime + (Math.abs(gap) < 0.05 ? gap : gap * (1 - Math.exp(-dt * 14))),
                loop,
              ),
            )
          else if (!grab && now > rest) {
            want = null
            film.play().catch(() => {})
          }
        }
        pad.style.setProperty('--at', (mod(film.currentTime - scrub.tap, loop) / loop).toFixed(4))
      }
      // Пока ролик ищет место, на холсте держится прошлый кадр
      if (film.readyState < 2 || !w) return
      const fresh = !film.seeking && film.currentTime !== frame
      if (fresh) frame = film.currentTime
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
          if (want === null) film.play().catch(() => {})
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
    if (scrub && pad) {
      const hold = (sec: number, ms: number) => {
        want = mod(sec, loop)
        rest = performance.now() + ms
        film.pause()
      }
      // Нажали: история с начала. Потянули: петля идёт за рукой, отпустили — встаёт на ближайший шаг и играет дальше
      const start = () => {
        want = null
        film.currentTime = scrub.tap
        film.play().catch(() => {})
      }
      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button) return
          grab = { x: e.clientX, from: film.currentTime, id: e.pointerId, moved: false }
        },
        { signal },
      )
      pad.addEventListener(
        'pointermove',
        (e) => {
          if (!grab || e.pointerId !== grab.id) return
          const dx = e.clientX - grab.x
          if (!grab.moved) {
            if (Math.abs(dx) < 6) return
            grab.moved = true
            pad.setPointerCapture(e.pointerId)
            pad.dataset.grab = ''
          }
          hold(grab.from + (dx / pad.clientWidth) * loop, 0)
        },
        { signal },
      )
      const drop = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return
        const { moved } = grab
        grab = null
        delete pad.dataset.grab
        if (moved && want !== null) {
          const at = want
          const far = (s: number) => Math.abs(mod(s - at + loop / 2, loop) - loop / 2)
          hold(
            scrub.stops.reduce((a, b) => (far(b) < far(a) ? b : a)),
            1100,
          )
        } else if (!moved && e.type === 'pointerup') start()
      }
      pad.addEventListener('pointerup', drop, { signal })
      pad.addEventListener('pointercancel', drop, { signal })
      pad.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            return start()
          }
          const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!dir) return
          e.preventDefault()
          const at = want ?? film.currentTime
          const ahead = (s: number) => mod((s - at) * dir - 0.05, loop)
          hold(
            scrub.stops.reduce((a, b) => (ahead(b) < ahead(a) ? b : a)),
            2500,
          )
        },
        { signal },
      )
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
  }, [src, focus, cut, scrub, still])

  return (
    <div
      className={styles.root}
      data-ready={ready || undefined}
      data-cut={cut || undefined}
      style={{ '--focus': `${focus * 100}%` } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- статическая выгрузка, оптимизатора next/image нет */}
      <img
        className={styles.poster}
        src={asset(`${src}/hero.webp`)}
        alt={label}
        width={cut ? 2048 : 1536}
        height={cut ? 1440 : 1080}
        decoding="async"
        fetchPriority="high"
      />
      <video
        ref={video}
        className={styles.video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      {scrub && (
        <div ref={area} className={hand.area} hidden={!ready}>
          <button type="button" className={hand.bar} data-on={ready || undefined}>
            <span className={hand.track} aria-hidden="true">
              {scrub.stops.map((s) => (
                <i key={s} style={{ insetInlineStart: `${(mod(s - scrub.tap, 6) / 6) * 100}%` }} />
              ))}
              <span className={hand.head} />
            </span>
            {hint}
          </button>
        </div>
      )}
    </div>
  )
}
