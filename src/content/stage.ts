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
   *  wide — ширина сцены в vw, если длинный заголовок иначе ложится на неё */
  world?: { src: string; color: string; focus?: number; light?: boolean; wide?: number }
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
  otrx: { world: { src: '/cases/otrx/3d', color: '#05346b', focus: 0.62 } },
  'meeting-rooms': { world: { src: '/cases/meeting-rooms/3d', color: '#b4c5d9', focus: 0.45, light: true, wide: 60 } },
  saldo: { world: { src: '/cases/saldo/3d', color: '#135936', focus: 0.5 } },
  'pix-bi': { world: { src: '/cases/pix-bi/3d', color: '#130c39', focus: 0.5 } },
  'vacation-plan': { world: { src: '/cases/vacation-plan/3d', color: '#edb65f', focus: 0.7, light: true, wide: 62 } },
  'meg-site': {
    h: 620,
    wide: true,
    tilt: { rx: 8, ry: -24, rz: 3 },
    planes: [
      { src: '/cases/meg-site/01.jpg', size: [1600, 4622], crop: { x: 0, y: 0, w: 1600, h: 1010 }, at: { x: 70, y: -50, z: -140, w: 760 }, r: 10, body: { d: 12, color: '#b9c4d2' } },
      { src: '/cases/meg-site/09.jpg', size: [1600, 5200], crop: { x: 0, y: 0, w: 1600, h: 2130 }, at: { x: 290, y: 90, z: 20, w: 250 }, r: 60, body: { d: 14, color: '#98a5b6' } },
      { src: '/cases/meg-site/04.jpg', size: [1600, 1178], crop: { x: 73, y: 74, w: 455, h: 985 }, at: { x: -370, y: 90, z: 110, w: 200 }, r: 40, body: { d: 14, color: '#98a5b6' } },
    ],
  },
  lotus: { world: { src: '/cases/lotus/3d', color: '#120304', focus: 0.5 } },
  'ubiray-rf': { world: { src: '/cases/ubiray-rf/3d', color: '#ff9130', focus: 0.45, light: true, wide: 60 } },
  'garden-td': { model: { src: '/cases/garden-td/3d/zmey.bin', poster: '/cases/garden-td/3d/zmey.webp' } },
}

export const getStage = (slug: string): Stage | undefined => STAGES[slug]
