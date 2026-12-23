'use client'

import { useEffect, useSyncExternalStore, type MouseEvent } from 'react'

/* Вкладка, фильтр и вид живут в sessionStorage: уход в кейс размонтирует главную,
   и без этого «назад» и «все кейсы» возвращали на подборку, а человека выносило в «Услуги» */
const VIEW = 'works-view'
const CARD = 'works-card'

const read = (key: string) => {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key: string, value: string | null) => {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, value)
  } catch {}
}

let saved: string | undefined
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}
const snapshot = () => (saved ??= read(VIEW) ?? '{}')

/** При гидратации отдаёт значения по умолчанию, при переходе внутри сайта — сразу сохранённые */
export function useStored<T extends object>(initial: T): [T, (patch: Partial<T>) => void] {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '{}')
  const parse = (s: string): T => {
    try {
      return { ...initial, ...JSON.parse(s) }
    } catch {
      return initial
    }
  }
  const set = (patch: Partial<T>) => {
    saved = JSON.stringify({ ...parse(snapshot()), ...patch })
    write(VIEW, saved)
    listeners.forEach((l) => l())
  }
  return [parse(raw), set]
}

/* Модуль переживает переходы, поэтому «назад» слышно ещё до монтирования главной */
let popped = ''
if (typeof window !== 'undefined') window.addEventListener('popstate', () => (popped = location.pathname))

/** Запомнить открытую карточку и где она стояла на экране */
export function rememberCard(e: MouseEvent) {
  const link = (e.target as Element).closest('a')
  const path = link?.getAttribute('href')?.match(/\/cases\/[^/]+\/$/)?.[0]
  if (!link?.parentElement || !path) return
  write(CARD, JSON.stringify({ path, top: Math.round(link.parentElement.getBoundingClientRect().top) }))
}

/** Вернулись «назад» или по «все кейсы» (#works): ставим ту же карточку на то же место */
export function useReturnToCard() {
  useEffect(() => {
    const back =
      popped === location.pathname ||
      location.hash === '#works' ||
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'back_forward'
    popped = ''
    const mark = read(CARD)
    if (!back || !mark) return write(CARD, null)
    // Два кадра: сначала Next ставит свою прокрутку к якорю, а список перерисовывается на сохранённую вкладку
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const { path, top } = JSON.parse(mark) as { path: string; top: number }
        const card = document.querySelector(`#works a[href$="${path}"]`)?.parentElement
        if (card) window.scrollBy({ top: card.getBoundingClientRect().top - top, behavior: 'instant' })
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
}
