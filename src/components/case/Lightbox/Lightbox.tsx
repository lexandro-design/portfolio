'use client'

import { useEffect, useRef, useState } from 'react'
import { Arrow } from '@/components/ui/Arrow'
import styles from './Lightbox.module.css'

/** tall — страница целиком: показываем по ширине и листаем внутри, а не ужимаем в экран */
type Item = { src: string; full: string; width: number; alt: string; tall: boolean }

// Увеличенная картинка на телефоне: таблицы и макеты читаются, а вбок листать недолго
const ZOOM = 1200

/** Самый крупный файл из srcset: увеличенной картинке 1x не хватает */
function largest(img: HTMLImageElement) {
  const [src, w] = img.srcset.split(',').pop()?.trim().split(' ') ?? []
  return src ? { full: src, width: parseInt(w) } : { full: img.currentSrc || img.src, width: Number(img.getAttribute('width')) }
}

// Выше этого соотношения картинка в экран не влезает читаемой
const TALL = 1.3

/**
 * Просмотр скриншотов на весь экран. Картинки с data-zoom на странице
 * открываются по клику; листать стрелками, клавишами и свайпом.
 * Список собирается из DOM в порядке страницы: обложка, потом галерея.
 * Скрытые картинки (второй вариант темы у скрина) в список не попадают.
 */
type Labels = { viewer: string; close: string; prev: string; next: string }

export function Lightbox({ labels }: { labels: Labels }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<Item[]>([])
  const [index, setIndex] = useState<number | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  /** Увеличена ли картинка и куда нажали, долями от её сторон */
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const [zoomable, setZoomable] = useState(false)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest<HTMLImageElement>('img[data-zoom]')
      if (!img) return
      const all = [...document.querySelectorAll<HTMLImageElement>('img[data-zoom]')].filter(
        (i) => i.offsetParent !== null,
      )
      setItems(
        all.map((i) => ({
          src: i.currentSrc || i.src,
          ...largest(i),
          alt: i.alt,
          // Размер файла из атрибутов: в галерее картинка обрезана кадром, её
          // отрисованная высота про саму страницу ничего не говорит
          tall: Number(i.getAttribute('height')) / Number(i.getAttribute('width')) > TALL,
        })),
      )
      setZoom(null)
      setIndex(all.indexOf(img))
    }
    // С клавиатуры: картинка в фокусе открывается Enter или пробелом, как кнопка
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      const img = e.target as HTMLElement
      if (!img.matches?.('img[data-zoom]')) return
      e.preventDefault()
      img.click()
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  // «Назад» на телефоне закрывает просмотр, а не уводит с кейса: у открытого просмотра своя запись в истории
  const open = index !== null
  useEffect(() => {
    if (!open) return
    history.pushState({ ...history.state, viewer: true }, '')
    const onPop = () => setIndex(null)
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (history.state?.viewer) history.back()
    }
  }, [open])

  const step = (d: number) => {
    setZoom(null)
    setIndex((i) => (i === null || items.length === 0 ? i : (i + d + items.length) % items.length))
  }

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const current = index === null ? null : items[index]

  // Увеличивать есть смысл только на узком экране и когда файл заметно крупнее показанного
  const canZoom = (img: HTMLImageElement) =>
    matchMedia('(max-width: 1023px)').matches && !!current && Math.min(ZOOM, current.width) > img.clientWidth * 1.3

  useEffect(() => {
    const box = stage.current
    const img = box?.querySelector('img')
    if (!zoom || !box || !img) return
    box.scrollTo(
      img.offsetLeft + zoom.x * img.offsetWidth - box.clientWidth / 2,
      img.offsetTop + zoom.y * img.offsetHeight - box.clientHeight / 2,
    )
  }, [zoom])

  return (
    <dialog
      ref={ref}
      className={styles.box}
      aria-label={labels.viewer}
      onClose={() => {
        setZoom(null)
        setIndex(null)
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIndex(null)
      }}
      onTouchStart={(e) => {
        // Два пальца — это щипок, увеличенную картинку пальцем двигают: в обоих случаях не листаем
        const t = e.touches
        const pinched = (window.visualViewport?.scale ?? 1) > 1.01
        touch.current = t.length > 1 || zoom || pinched ? null : { x: t[0].clientX, y: t[0].clientY }
      }}
      onTouchEnd={(e) => {
        if (touch.current === null) return
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      {current && (
        <>
          <div className={styles.bar}>
            <span>
              {String((index ?? 0) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}{' '}
              · {current.alt}
            </span>
            <button type="button" className={styles.close} onClick={() => setIndex(null)}>
              {labels.close}
            </button>
          </div>
          <div className={styles.frame}>
            <div
              ref={stage}
              className={styles.stage}
              data-tall={current.tall || undefined}
              data-zoomed={zoom ? '' : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- уже загруженная картинка со страницы */}
              <img
                key={current.src}
                className={styles.image}
                src={zoom ? current.full : current.src}
                alt={current.alt}
                style={zoom ? { inlineSize: Math.min(ZOOM, current.width) } : undefined}
                onLoad={(e) => setZoomable(canZoom(e.currentTarget) || !!zoom)}
                onClick={(e) => {
                  if (zoom) return setZoom(null)
                  if (!canZoom(e.currentTarget)) return
                  const r = e.currentTarget.getBoundingClientRect()
                  setZoom({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height })
                }}
              />
            </div>
            {zoomable && <span className={styles.zoom} data-zoomed={zoom ? '' : undefined} aria-hidden="true" />}
          </div>
          {items.length > 1 && (
            <div className={styles.nav}>
              <button type="button" aria-label={labels.prev} onClick={() => step(-1)}>
                <Arrow size={20} dir="left" />
              </button>
              <button type="button" aria-label={labels.next} onClick={() => step(1)}>
                <Arrow size={20} />
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  )
}
