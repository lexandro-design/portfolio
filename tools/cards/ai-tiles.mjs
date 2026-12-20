// Плитки четырёх разборов /ai/ для главной: настоящие экраны и схемы разборов на поле цвета кейса.
// Хайку и агент заявок — кадры со страницы /ai/ (ru и en, zh и ja получают английский кадр),
// офис и наставник — снимки интерфейсов из public/ai. Размер и поле — как у tiles.mjs.
// node tools/cards/ai-tiles.mjs [адрес dev или сборки] [slug…]
import { chromium } from '@playwright/test'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const base = process.argv[2] ?? 'http://localhost:3879/portfolio/'
const only = process.argv.slice(3)
const W = 1216
const H = 860
const SIDE = 88
const TOP = 148

const accents = JSON.parse(readFileSync(`${ROOT}/src/content/data/accents.json`, 'utf8'))
const paper = (slug) => {
  const c = accents[slug]
  return `background:linear-gradient(150deg,color-mix(in oklab,${c} 78%,#0b0c10) 0%,color-mix(in oklab,${c} 30%,#0b0c10) 100%)`
}
const data = (buf, type = 'png') => `data:image/${type};base64,${buf.toString('base64')}`
const file = (p) => data(readFileSync(`${ROOT}/${p}`), p.endsWith('.jpg') ? 'jpeg' : 'webp')

const page = (slug, body) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
.tile{position:relative;width:100%;height:100%;overflow:hidden;${paper(slug)}}
.win{position:absolute;left:${SIDE}px;right:${SIDE}px;top:${TOP}px;bottom:-40px;overflow:hidden;border-radius:20px 20px 0 0;
  box-shadow:0 0 0 1px rgb(255 255 255/.14),0 50px 110px -10px rgb(0 0 0/.6),0 12px 30px rgb(0 0 0/.3)}
.win img{display:block;width:100%}
.float{position:absolute;z-index:3;border-radius:18px;overflow:hidden;
  box-shadow:0 0 0 1px rgb(255 255 255/.16),0 40px 80px -12px rgb(0 0 0/.65),0 10px 26px rgb(0 0 0/.35)}
.float img{display:block;width:100%}
</style><div class="tile">${body}</div>`

const browser = await chromium.launch()
const composer = await browser.newContext({ viewport: { width: W, height: H } })

async function render(slug, html, name) {
  const p = await composer.newPage()
  await p.setContent(html, { waitUntil: 'load' })
  await p.waitForTimeout(150)
  const dir = `${ROOT}/public/cases/${slug}`
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/${name}.jpg`, await p.screenshot({ type: 'jpeg', quality: 90 }))
  await p.close()
}

/** Кадры элементов со страницы /ai/: конечное состояние без движения, тёмная тема */
async function grab(locale) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  await ctx.addInitScript(() => localStorage.setItem('theme', 'dark'))
  const p = await ctx.newPage()
  await p.goto(`${base}${locale === 'ru' ? '' : `${locale}/`}ai/`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(800)
  const shot = async (sel) => {
    const l = p.locator(sel).first()
    await l.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await p.waitForTimeout(400)
    return l.screenshot()
  }
  const out = {
    live: await shot('.live'),
    lat: await shot('#haiku svg.lat'),
    funnel: await shot('#leads svg.sch'),
    figs: await shot('[class*="__idxFigs"]'),
  }
  await ctx.close()
  return out
}

const DARK = '#0a0a0a'

const TILES = {
  /* Гистограмма времени решения и живая команда «Выключи свет» поверх неё */
  haiku: (g) =>
    `<div class="win" style="background:${DARK};padding:72px 40px 0"><img src="${data(g.lat)}"></div>` +
    `<img src="${data(g.figs)}" style="position:absolute;z-index:2;left:128px;top:560px;width:470px">` +
    `<div class="float" style="left:640px;top:432px;width:430px;background:${DARK}"><img src="${data(g.live)}"></div>`,
  /* Воронка: 2 341 заявка → 261 карточка */
  'lead-agent': (g) =>
    `<div class="win" style="background:${DARK};padding:40px 24px 0"><img src="${data(g.funnel)}"></div>`,
  /* «Ждёт тебя» на компьютере и на телефоне */
  'ai-office': () =>
    `<div class="win" style="background:#f6f6f4;right:200px"><img src="${file('public/ai/office/now.jpg')}"></div>` +
    `<div class="float" style="right:72px;top:236px;width:300px;border-radius:30px;border:6px solid #111"><img src="${file('public/ai/office/phone.jpg')}"></div>`,
  /* Два ответа наставника: со ссылками на пункты и честное «в базе этого нет» */
  'rag-mentor': () =>
    `<div class="win" style="background:#f2f3f5;padding:36px 24px 0;display:grid;gap:18px;align-content:start">` +
    `<img src="${file('public/ai/mentor/test.jpg')}"><img src="${file('public/ai/mentor/trap.jpg')}"></div>`,
}

const want = (s) => !only.length || only.includes(s)
const live = ['haiku', 'lead-agent'].some(want)
const grabbed = live ? { ru: await grab('ru'), en: await grab('en') } : null

for (const [slug, make] of Object.entries(TILES)) {
  if (!want(slug)) continue
  if (slug === 'haiku' || slug === 'lead-agent') {
    await render(slug, page(slug, make(grabbed.ru)), 'tile')
    await render(slug, page(slug, make(grabbed.en)), 'tile-en')
    const dir = `${ROOT}/public/cases/${slug}`
    for (const l of ['zh', 'ja']) copyFileSync(`${dir}/tile-en.jpg`, `${dir}/tile-${l}.jpg`)
  } else {
    await render(slug, page(slug, make()), 'tile')
  }
  console.log('плитка', slug)
}
await browser.close()
