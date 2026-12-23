'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import type { Crop, Lift, Plane, Stage } from '@/content/stage'
import { asset, video2x } from '@/lib/asset'
import { stillMotion } from '@/lib/still'
import { useReduced } from '@/components/case/Showcase/hooks'
import { LoopVideo } from '@/components/ui/Shot/LoopVideo'
import styles from './HeroStage.module.css'
import { World } from './World'
import { Zmey } from './Zmey'

type Vars = CSSProperties & Record<`--${string}`, string | number>

/** Фон, который показывает вырезанный прямоугольник файла на всю площадь блока */
const cut = (src: string, [W, H]: [number, number], c: Crop): CSSProperties => ({
  backgroundImage: `url("${asset(src)}")`,
  backgroundSize: `${(W / c.w) * 100}% ${(H / c.h) * 100}%`,
  backgroundPosition: `${W === c.w ? 0 : (c.x / (W - c.w)) * 100}% ${H === c.h ? 0 : (c.y / (H - c.h)) * 100}%`,
})

const u = (n: number) => `calc(${Math.round(n * 100) / 100} * var(--u))`

function Raised({ p, l, k, i }: { p: Plane; l: Lift; k: number; i: number }) {
  const style: Vars = {
    left: u((l.x - p.crop.x) * k),
    top: u((l.y - p.crop.y) * k),
    width: u(l.w * k),
    height: u(l.h * k),
    '--z': u(l.z),
    '--r': u((l.r ?? 0) * k),
    '--i': i,
  }
  return (
    <div className={styles.lift} style={style} data-solid={l.side ? '' : undefined}>
      {l.hole && <i className={styles.hole} style={{ background: l.hole }} />}
      {l.side && (
        <>
          <i className={styles.sideL} style={{ background: l.side }} />
          <i className={styles.sideX} style={{ background: l.side }} />
          <i className={styles.sideY} style={{ background: l.side }} />
        </>
      )}
      <div className={styles.face} style={cut(p.src, p.size, l)}>
        {p.to && l.to && <div className={l.last ? styles.nextLast : styles.next} style={cut(p.to.src, p.to.size, l.to)} />}
      </div>
    </div>
  )
}

function Sheet({ p, i }: { p: Plane; i: number }) {
  const k = p.at.w / p.crop.w
  const h = p.crop.h * k
  const layers = p.body ? Math.max(3, Math.round(p.body.d / 3)) : 0
  const style: Vars = {
    width: u(p.at.w),
    height: u(h),
    marginLeft: u(-p.at.w / 2 + p.at.x),
    marginTop: u(-h / 2 + p.at.y),
    '--r': u((p.r ?? 0) * k),
    '--z': u(p.at.z ?? 0),
    '--rx': `${p.at.rx ?? 0}deg`,
    '--ry': `${p.at.ry ?? 0}deg`,
    '--rz': `${p.at.rz ?? 0}deg`,
    '--i': i,
  }
  return (
    <div className={styles.plane} style={style} data-dim={p.dim ? '' : undefined}>
      {Array.from({ length: layers }, (_, n) => (
        <i
          key={n}
          className={styles.body}
          style={{ background: p.body?.color, transform: `translateZ(${u(-((n + 1) * (p.body?.d ?? 0)) / layers)})` }}
        />
      ))}
      <div className={styles.face} style={cut(p.src, p.size, p.crop)}>
        {p.to && (
          <>
            <div className={styles.next} style={cut(p.to.src, p.to.size, p.to.crop)} />
            <i className={styles.scan} />
          </>
        )}
      </div>
      {p.lifts?.map((l, n) => <Raised key={n} p={p} l={l} k={k} i={n} />)}
    </div>
  )
}

/**
 * Сцена в шапке дизайн-кейса: работа видна на первом экране, до прокрутки.
 * Экраны собираются в объём один раз при открытии, потом сцена чуть
 * поворачивается за курсором. Картинка статична на телефоне и в спокойном виде
 */
export function HeroStage({ stage, label, hint, drag }: { stage: Stage; label: string; hint: string; drag: string }) {
  const root = useRef<HTMLDivElement>(null)
  const still = useReduced()

  useEffect(() => {
    const el = root.current
    if (!el || !stage.planes || still || stillMotion() || !matchMedia('(hover: hover) and (min-width: 1024px)').matches) return
    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    const tick = () => {
      x += (tx - x) * 0.07
      y += (ty - y) * 0.07
      el.style.setProperty('--mx', x.toFixed(4))
      el.style.setProperty('--my', y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      if (scrollY > innerHeight) return
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
      el.style.removeProperty('--mx')
      el.style.removeProperty('--my')
    }
  }, [stage, still])

  if (stage.model) return <Zmey src={stage.model.src} poster={stage.model.poster} label={label} hint={hint} />

  if (stage.world) return <World src={stage.world.src} focus={stage.world.focus} cut={stage.world.cut} scrub={stage.world.scrub} hint={drag} label={label} />

  if (stage.film) {
    const f = stage.film
    return (
      <div className={styles.film}>
        <LoopVideo className={styles.video} src={asset(f.src)} src2x={video2x(f.src)} poster={asset(f.poster)} width={1600} height={780} label={label} screen="wide" eager />
        <LoopVideo className={styles.video} src={asset(f.mobile.src)} src2x={video2x(f.mobile.src)} poster={asset(f.mobile.poster)} width={750} height={1180} label={label} screen="narrow" eager />
      </div>
    )
  }

  const style: Vars = {
    '--h': stage.h ?? 0,
    '--tx': `${stage.tilt?.rx ?? 0}deg`,
    '--ty': `${stage.tilt?.ry ?? 0}deg`,
    '--tz': `${stage.tilt?.rz ?? 0}deg`,
  }
  return (
    <div ref={root} className={styles.root} style={style} role="img" aria-label={label} data-wide={stage.wide ? '' : undefined}>
      <div className={styles.view}>
        <div className={styles.world}>
          {stage.planes?.map((p, i) => <Sheet key={i} p={p} i={i} />)}
        </div>
      </div>
    </div>
  )
}
