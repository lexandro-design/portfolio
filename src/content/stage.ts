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
  /** Готовый 3D-ролик во всю сцену */
  film?: { src: string; poster: string; mobile: { src: string; poster: string } }
}

const FREE = '#2f9f76'
const BUSY = '#e8562a'
const OFF = '#7d8794'

/** Комнаты списка: занятые стоят выше свободных */
const rooms = [
  [FREE, FREE, FREE, BUSY],
  [FREE, FREE, BUSY, FREE],
  [FREE, FREE, BUSY, OFF],
].flatMap((row, j) =>
  row.map((side, i): Lift => ({
    x: 293 + i * 326.7,
    y: 356 + j * 227,
    w: 300,
    h: 200,
    r: 14,
    side,
    z: side === BUSY ? 58 : side === FREE ? 18 : 6,
  })),
)

/** Столбики «Истечения по месяцам»: верх каждого в пикселях файла */
const bars = [849, 821, 808, 794, 752, 738, 752, 766, 794, 807, 821, 835].map(
  (y, i): Lift => ({ x: 453 + i * 43.3, y, w: 37, h: 877 - y, z: 18 + (877 - y) * 0.38, side: '#4b3686' }),
)

const phone = (src: string, x: number, at: Plane['at'], color: string, lifts?: Lift[]): Plane => ({
  src,
  size: [1600, 1100],
  crop: { x, y: 100, w: 415, h: 900 },
  r: 52,
  at,
  body: { d: 22, color },
  lifts,
})

const STAGES: Record<string, Stage> = {
  parfumeria: {
    h: 560,
    film: {
      src: '/cases/parfumeria/hero.mp4',
      poster: '/cases/parfumeria/hero.jpg',
      mobile: { src: '/cases/parfumeria/hero-mobile.mp4', poster: '/cases/parfumeria/hero-mobile.jpg' },
    },
  },
  otrx: {
    h: 600,
    tilt: { rx: 20, ry: -24, rz: 5 },
    planes: [
      {
        src: '/cases/otrx/01.jpg',
        size: [1600, 760],
        crop: { x: 0, y: 0, w: 1600, h: 760 },
        at: { x: -50, y: -120, z: -260, w: 860 },
        r: 14,
        dim: true,
      },
      {
        src: '/cases/otrx/02.jpg',
        size: [1600, 1257],
        crop: { x: 36, y: 547, w: 1528, h: 674 },
        at: { x: -20, y: 60, z: 40, w: 860 },
        r: 14,
        to: { src: '/cases/otrx/03.jpg', size: [1600, 1202], crop: { x: 36, y: 542, w: 1528, h: 659 } },
        lifts: [
          { x: 1275, y: 547, w: 289, h: 37, z: 44, r: 6, hole: '#0056a6', to: { x: 1275, y: 542, w: 289, h: 37 }, last: true },
          { x: 58, y: 626, w: 667, h: 450, z: 36, r: 14, hole: '#eef2f8', to: { x: 58, y: 621, w: 667, h: 450 } },
        ],
      },
    ],
  },
  'meeting-rooms': {
    h: 640,
    tilt: { rx: 48, ry: 0, rz: -26 },
    planes: [
      {
        src: '/cases/meeting-rooms/01.jpg',
        size: [1600, 1138],
        crop: { x: 0, y: 0, w: 1600, h: 1138 },
        at: { x: -20, y: -10, w: 830 },
        r: 14,
        body: { d: 14, color: '#c3cedb' },
        lifts: rooms,
      },
    ],
  },
  saldo: {
    h: 620,
    tilt: { rx: 8, ry: -22, rz: 3 },
    planes: [
      phone('/cases/saldo/01.jpg', 844, { x: -335, y: 70, z: -40, w: 236 }, '#cfcdc2'),
      phone('/cases/saldo/04.jpg', 341, { x: 300, y: 70, z: -40, w: 236 }, '#cfcdc2'),
      phone('/cases/saldo/04.jpg', 844, { x: 0, y: 40, z: 60, w: 262 }, '#2a2f2e', [
        { x: 861, y: 265, w: 381, h: 183, z: 38, r: 18, hole: '#0d0f10' },
        { x: 861, y: 563, w: 381, h: 235, z: 22, r: 18, hole: '#0d0f10' },
      ]),
    ],
  },
  'pix-bi': {
    h: 620,
    tilt: { rx: 46, ry: 0, rz: -22 },
    planes: [
      {
        src: '/cases/pix-bi/01.jpg',
        size: [1600, 1205],
        crop: { x: 392, y: 110, w: 1208, h: 845 },
        at: { x: -20, y: -10, w: 830 },
        r: 14,
        body: { d: 14, color: '#c5c9e2' },
        lifts: [
          ...[408, 704, 1001, 1297].map((x): Lift => ({ x, y: 125, w: 283, h: 82, z: 26, r: 18, side: '#c5c9e2' })),
          ...bars,
          { x: 1022, y: 710, w: 174, h: 174, z: 44, r: 90, hole: '#eef0fa' },
          ...[357, 390, 423].map((y): Lift => ({ x: 1167, y, w: 95, h: 22, z: 30, r: 5, side: '#b3161b' })),
        ],
      },
    ],
  },
  'vacation-plan': {
    h: 620,
    tilt: { rx: 46, ry: 0, rz: -22 },
    planes: [
      {
        src: '/cases/vacation-plan/01.jpg',
        size: [1600, 1138],
        crop: { x: 0, y: 72, w: 1216, h: 850 },
        at: { x: -20, y: -10, w: 830 },
        r: 14,
        body: { d: 14, color: '#bfcbd9' },
        lifts: [
          { x: 542, y: 357, w: 84, h: 61, z: 74, side: '#3fa877' },
          { x: 711, y: 419, w: 84, h: 61, z: 52, side: '#d9a02f' },
          { x: 542, y: 543, w: 84, h: 61, z: 52, side: '#d9a02f' },
          { x: 36, y: 148, w: 355, h: 35, z: 22, r: 14, hole: '#dfe6ee' },
          { x: 458, y: 211, w: 337, h: 47, z: 26, side: '#8fb0d2' },
          { x: 795, y: 211, w: 338, h: 47, z: 16, side: '#a9c2dc' },
        ],
      },
    ],
  },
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
  lotus: {
    h: 620,
    wide: true,
    tilt: { rx: 10, ry: -26, rz: 4 },
    planes: [
      { src: '/cases/lotus/02.jpg', size: [1463, 3316], crop: { x: 0, y: 0, w: 1463, h: 760 }, at: { x: 70, y: -40, z: -130, w: 780 }, r: 12, body: { d: 14, color: '#3a1512' } },
      { src: '/cases/lotus/04.jpg', size: [1600, 1132], crop: { x: 573, y: 73, w: 455, h: 985 }, at: { x: 300, y: 80, z: 60, w: 200 }, r: 34, body: { d: 14, color: '#4a4a4a' } },
      { src: '/cases/lotus/04.jpg', size: [1600, 1132], crop: { x: 73, y: 73, w: 455, h: 985 }, at: { x: -370, y: 90, z: 110, w: 204 }, r: 34, body: { d: 14, color: '#4a4a4a' } },
    ],
  },
  'ubiray-rf': {
    h: 620,
    wide: true,
    tilt: { rx: 12, ry: -24, rz: 4 },
    planes: [
      {
        src: '/cases/ubiray-rf/01.jpg',
        size: [1600, 4504],
        crop: { x: 0, y: 0, w: 1600, h: 1180 },
        at: { x: 70, y: -20, z: -110, w: 750 },
        r: 12,
        body: { d: 12, color: '#d8d2c6' },
        lifts: [
          { x: 36, y: 247, w: 1528, h: 306, z: 26, r: 28, hole: '#eceff3' },
          { x: 72, y: 470, w: 166, h: 166, z: 58, r: 90, hole: '#fff' },
          { x: 1284, y: 670, w: 246, h: 58, z: 34, r: 26, hole: '#fff' },
        ],
      },
      { src: '/cases/ubiray-rf/03.jpg', size: [1600, 1132], crop: { x: 73, y: 73, w: 455, h: 985 }, at: { x: -400, y: 100, z: 120, w: 196 }, r: 40, body: { d: 14, color: '#c9c2b4' } },
    ],
  },
  'garden-td': { model: { src: '/cases/garden-td/3d/zmey.bin', poster: '/cases/garden-td/3d/zmey.webp' } },
}

export const getStage = (slug: string): Stage | undefined => STAGES[slug]
