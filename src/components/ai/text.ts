const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Разметка из материалов кейсов: пути картинок получают basePath */
export const html = (s: string) => ({ __html: s.replaceAll('%%BASE%%', BASE) })
export const pad = (n: number) => String(n).padStart(2, '0')
/** «Кейс 01 · в жилой квартире с октября 2026» → «в жилой квартире с октября 2026»: номер стоит отдельно */
export const kick = (s: string) => s.replace(/^(Кейс|Case)\s*\d+\s*·\s*/i, '')
