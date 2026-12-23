'use client'

import { useEffect, useState } from 'react'
import { useReduced } from '@/components/case/Showcase/hooks'
import { stillMotion } from '@/lib/still'
import { usePlay } from './usePlay'

/**
 * usePlay, у которого первый вид уже заполнен: сценарий начинается с шага start,
 * а не с пустых панелей. Шаг подменён уже в статической разметке, поэтому
 * высота и содержимое после загрузки не прыгают. Без движения всё как в usePlay
 */
export function usePlayFrom(spans: number[], start: number, opts?: Parameters<typeof usePlay>[1]): ReturnType<typeof usePlay> {
  const [ref, play] = usePlay(spans, opts)
  const still = useReduced()
  const [ready, setReady] = useState(false)
  const { stopped, go, toggle } = play

  // Два такта: go ставит на паузу на нужном шаге, toggle на следующем рендере снимает её
  useEffect(() => {
    if (ready) return
    const id = window.setTimeout(() => {
      if (stillMotion()) setReady(true)
      else if (!stopped) go(start)
      else {
        toggle()
        setReady(true)
      }
    })
    return () => window.clearTimeout(id)
  }, [ready, stopped, go, toggle, start])

  return [ref, ready || still ? play : { ...play, step: start }]
}
