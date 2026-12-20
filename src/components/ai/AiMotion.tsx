'use client'

import { useEffect } from 'react'
import type { Locale } from '@/i18n/config'

/**
 * Движение раздела «ИИ-кейсы» поверх готовой разметки: блоки .rv проявляются при прокрутке,
 * счётчики .cnt добегают до своего значения, гистограммы и полосы растут, а на первом экране
 * по кругу идёт настоящая команда из лога: фраза, распознавание, решение, лампа гаснет.
 * При «меньше движения» и в спокойном виде всё стоит в конечном состоянии, схемы на паузе
 */
export function AiMotion({ locale }: { locale: Locale }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-ai]')
    if (!root) return
    const ru = locale === 'ru'
    const fmt = (v: number, d: number) => {
      const [i, f] = v.toFixed(d).split('.')
      const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ru ? '\u00a0' : ',')
      return f ? int + (ru ? ',' : '.') + f : int
    }
    const key = ru ? 'ru' : 'en'
    const paint = (el: HTMLElement, v: number) => {
      el.textContent = (el.dataset['p' + key] ?? '') + fmt(v, +(el.dataset.d ?? 0)) + (el.dataset['u' + key] ?? '')
    }
    const cnts = [...root.querySelectorAll<HTMLElement>('.cnt')]
    cnts.forEach((el) => paint(el, +(el.dataset.n ?? 0)))

    const still =
      matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.theme === 'calm'
    const svgs = [...root.querySelectorAll<SVGSVGElement>('svg')]
    if (still) {
      svgs.forEach((s) => s.pauseAnimations?.())
      root.querySelectorAll('.rv').forEach((el) => el.classList.add('in'))
      return
    }

    root.classList.add('anim')
    const timers: number[] = []
    let raf = 0
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const count = (el: HTMLElement) => {
      const n = +(el.dataset.n ?? 0)
      const t0 = performance.now()
      const f = (t: number) => {
        const k = Math.min(1, (t - t0) / 1300)
        paint(el, n * ease(k))
        if (k < 1) requestAnimationFrame(f)
      }
      requestAnimationFrame(f)
    }
    cnts.forEach((el) => paint(el, 0))
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          const el = e.target as HTMLElement
          el.classList.add('in')
          el.querySelectorAll<HTMLElement>('.cnt').forEach(count)
          io.unobserve(el)
        }),
      { threshold: 0.15 },
    )
    root.querySelectorAll('.rv').forEach((el) => io.observe(el))
    // Счётчики вне .rv (оглавление, первый экран) считаются, когда сами попали в экран
    const io2 = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          count(e.target as HTMLElement)
          io2.unobserve(e.target)
        }),
      { threshold: 0.5 },
    )
    cnts.filter((el) => !el.closest('.rv')).forEach((el) => io2.observe(el))

    // Живая команда: настоящее время от конца фразы до ответа лампы
    const hero = root.querySelector<HTMLElement>('[data-hero]')
    const live = root.querySelector<HTMLElement>('.live')
    const clock = live?.querySelector<HTMLElement>('#lt')
    if (hero && live && clock) {
      const lamp = live.querySelector('.lamp')!
      const evs = [...live.querySelectorAll<HTMLElement>('.ev div')]
      const s1 = live.querySelector<HTMLElement>('.s1')!
      const s2 = live.querySelector<HTMLElement>('.s2')!
      const show = (t: number) => {
        clock.textContent = fmt(t, 2)
        s1.style.setProperty('--a', (Math.min(t, 0.33) / 1.25) * 100 + '%')
        s2.style.setProperty('--b', (Math.max(0, Math.min(t, 1.08) - 0.33) / 1.25) * 100 + '%')
        evs.forEach((e) => e.classList.toggle('hit', t >= +(e.dataset.at ?? 0)))
        const on = t < 1.08
        lamp.classList.toggle('off', !on)
        hero.toggleAttribute('data-lit', on)
        live.classList.toggle('lit', on)
        live.classList.toggle('done', !on)
      }
      const cycle = () => {
        live.classList.remove('run')
        void live.offsetWidth
        live.classList.add('run', 'talk')
        show(0)
        timers.push(
          window.setTimeout(() => {
            live.classList.remove('talk')
            const t0 = performance.now()
            const f = (n: number) => {
              const t = Math.min(1.08, (n - t0) / 1000)
              show(t)
              if (t < 1.08) raf = requestAnimationFrame(f)
              else timers.push(window.setTimeout(cycle, 3200))
            }
            raf = requestAnimationFrame(f)
          }, 1100),
        )
      }
      cycle()
    }

    return () => {
      io.disconnect()
      io2.disconnect()
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
      root.classList.remove('anim')
    }
  }, [locale])

  return null
}
