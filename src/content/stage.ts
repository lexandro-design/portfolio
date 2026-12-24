/**
 * Объёмная сцена в шапке дизайн-кейса: настоящие экраны проекта стоят в пространстве,
 * а главное в них поднято над плоскостью. Все числа по картинке — пиксели файла,
 * все числа по сцене — единицы, ширина сцены 1000
 */
export type Crop = { x: number; y: number; w: number; h: number }

/** Кусок того же экрана, поднятый над ним. side — цвет торцов, тогда кусок становится бруском */
export type Lift = Crop & { z: number; r?: number; side?: string; /** Цвет экрана под куском, который не стал бруском */ hole?: string; /** Место в сменном кадре, если вёрстка там сдвинута */ to?: Crop; /** Сменяется разом в конце прохода */ last?: boolean }

export type Plane = {
  src: string
  /** Размер файла */
  size: [number, number]
  crop: Crop
  /** Центр плоскости относительно центра сцены и ширина */
  at: { x: number; y: number; z?: number; w: number; rx?: number; ry?: number; rz?: number }
  r?: number
  /** Толщина корпуса и его цвет */
  body?: { d: number; color: string }
  /** Второй кадр, который открывает линия проверки */
  to?: { src: string; size: [number, number]; crop: Crop }
  lifts?: Lift[]
  dim?: boolean
}

/** Петлю мотают рукой. Секунды ролика: tap — откуда начинается история по нажатию, stops — где она встаёт, когда отпустили.
 *  Ролик пишется с частыми опорными кадрами (pack2.py kk=12), иначе перемотка дёргается */
export type Scrub = { tap: number; stops: number[] }

export type Stage = {
  /** Наклон всей сцены */
  tilt?: { rx?: number; ry?: number; rz?: number }
  /** Высота сцены в тех же единицах */
  h?: number
  planes?: Plane[]
  /** Экран и телефон рядом: на узком окне сцена вписывается целиком */
  wide?: boolean
  /** Живая 3D-модель (Змей из игры) */
  model?: { src: string; poster: string }
  /** Свой мир кейса: 3D-ролик с картой глубины, цвет шапки и точка кадра, которая остаётся на телефоне. light — светлый мир, текст тёмный,
   *  cut — сцена вырезана, фон шапки даёт тема сайта, color только подкрашивает его,
   *  wide — ширина сцены в vw, если длинный заголовок иначе ложится на неё */
  world?: { src: string; color: string; focus?: number; light?: boolean; wide?: number; cut?: boolean; scrub?: Scrub }
  /** Готовый 3D-ролик во всю сцену */
  film?: { src: string; poster: string; mobile: { src: string; poster: string } }
}

const STAGES: Record<string, Stage> = {
  parfumeria: {
    h: 560,
    film: {
      src: '/cases/parfumeria/hero.mp4',
      poster: '/cases/parfumeria/hero.jpg',
      mobile: { src: '/cases/parfumeria/hero-mobile.mp4', poster: '/cases/parfumeria/hero-mobile.jpg' },
    },
  },
  otrx: { world: { src: '/cases/otrx/3d', color: '#1560c0', focus: 0.55, cut: true } },
  'meeting-rooms': { world: { src: '/cases/meeting-rooms/3d', color: '#4d8fd6', focus: 0.5, wide: 52, cut: true } },
  saldo: { world: { src: '/cases/saldo/3d', color: '#0f9b67', focus: 0.5, wide: 64, cut: true } },
  'pix-bi': { world: { src: '/cases/pix-bi/3d', color: '#5b3fd6', focus: 0.5, wide: 62, cut: true } },
  'vacation-plan': { world: { src: '/cases/vacation-plan/3d', color: '#f0a93a', focus: 0.5, wide: 60, cut: true } },
  'meg-site': { world: { src: '/cases/meg-site/3d', color: '#4f95dc', focus: 0.5, wide: 56, cut: true } },
  lotus: { world: { src: '/cases/lotus/3d', color: '#b3202a', focus: 0.5, wide: 62, cut: true } },
  'ubiray-rf': { world: { src: '/cases/ubiray-rf/3d', color: '#ffa21f', focus: 0.5, wide: 60, cut: true } },
  'ai-translator': { world: { src: '/cases/ai-translator/3d', color: '#6a4dff', focus: 0.5, cut: true } },
  'packaging-bots': { world: { src: '/cases/packaging-bots/3d', color: '#12a08d', focus: 0.5, wide: 58, cut: true, scrub: { tap: 3, stops: [3.3, 3.87, 4.4, 5.17, 0.43, 1.2, 1.67, 2.02] } } },
  tsekh: { world: { src: '/cases/tsekh/3d', color: '#d9471f', focus: 0.5, wide: 60, cut: true } },
  osq: { world: { src: '/cases/osq/3d', color: '#1fb68c', focus: 0.5, cut: true } },
  'tg-assistant': { world: { src: '/cases/tg-assistant/3d', color: '#2f6fc8', focus: 0.5, cut: true } },
  haiku: { world: { src: '/cases/haiku/3d', color: '#8d74f0', focus: 0.5, cut: true } },
  'ai-office': { world: { src: '/cases/ai-office/3d', color: '#1b8fa3', focus: 0.5, wide: 62, cut: true } },
  'channel-pipeline': { world: { src: '/cases/channel-pipeline/3d', color: '#f59a1c', focus: 0.5, wide: 60, cut: true, scrub: { tap: 2.37, stops: [3.18, 3.82, 4.47, 5.13, 5.85, 1.17, 2.2] } } },
  'prof-study': { world: { src: '/cases/prof-study/3d', color: '#1b62c4', focus: 0.5, cut: true } },
  'svarka-3d': { world: { src: '/cases/svarka-3d/3d', color: '#e07b1f', focus: 0.5, cut: true } },
  'resort-bot': { world: { src: '/cases/resort-bot/3d', color: '#f2a07a', focus: 0.5, wide: 58, cut: true } },
  tetrasis: { world: { src: '/cases/tetrasis/3d', color: '#8fbf4f', focus: 0.5, cut: true } },
  'fitness-bot': { world: { src: '/cases/fitness-bot/3d', color: '#f0803a', focus: 0.5, cut: true } },
  'uni-bot': { world: { src: '/cases/uni-bot/3d', color: '#5fbf95', focus: 0.5, wide: 59, cut: true } },
  'svarprom-nn': { world: { src: '/cases/svarprom-nn/3d', color: '#f58a1f', focus: 0.5, cut: true } },
  svarnoy52: { world: { src: '/cases/svarnoy52/3d', color: '#2f6fb5', focus: 0.5, cut: true } },
  'lead-agent': { world: { src: '/cases/lead-agent/3d', color: '#5a4bf0', focus: 0.5, cut: true } },
  'mail-to-crm': { world: { src: '/cases/mail-to-crm/3d', color: '#7d6ae6', focus: 0.5, wide: 57, cut: true } },
  'rag-mentor': { world: { src: '/cases/rag-mentor/3d', color: '#e58aa3', focus: 0.5, cut: true } },
  'dice-bots': { world: { src: '/cases/dice-bots/3d', color: '#c81f3a', focus: 0.5, cut: true } },
  'salon-booking': { world: { src: '/cases/salon-booking/3d', color: '#ef6d8e', focus: 0.5, cut: true } },
  'brain-search': { world: { src: '/cases/brain-search/3d', color: '#a04a72', focus: 0.5, cut: true } },
  'media-to-rag': { world: { src: '/cases/media-to-rag/3d', color: '#4f9a7c', focus: 0.5, cut: true } },
  'ai-console': { world: { src: '/cases/ai-console/3d', color: '#2fbf86', focus: 0.5, cut: true } },
  'call-recorder': { world: { src: '/cases/call-recorder/3d', color: '#b0306f', focus: 0.5, wide: 57, cut: true } },
  'art-school': { world: { src: '/cases/art-school/3d', color: '#e9654a', focus: 0.5, wide: 62, cut: true } },
  'team-reports': { world: { src: '/cases/team-reports/3d', color: '#c99a4a', focus: 0.5, cut: true } },
  reckon: { world: { src: '/cases/reckon/3d', color: '#d8402c', focus: 0.5, cut: true } },
  'garden-td': { model: { src: '/cases/garden-td/3d/zmey.bin', poster: '/cases/garden-td/3d/zmey.webp' } },
}

export const getStage = (slug: string): Stage | undefined => STAGES[slug]
