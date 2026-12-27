// Картинки из HTML тем же шрифтом и токенами, что на сайте:
//   public/og/*.jpg (кейсы, og/en — для en, zh, ja), *.png (главная) — превью ссылок (Telegram, соцсети), 1200×630
//   ../lexandro-design/assets  — блоки README профиля, тёмные и светлые
// node tools/cards/render.mjs [og|profile]
import { chromium } from '@playwright/test'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cases, casesEn } from './cases.mjs'

// Тексты блоков профиля берём из английского словаря сайта, чтобы не расходились
const dict = JSON.parse(
  await readFile(join(resolve(fileURLToPath(new URL('../..', import.meta.url))), 'src/content/data/dict/en.json'), 'utf8'),
)

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const PROFILE = resolve(ROOT, '../lexandro-design/assets')
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

const cards = new Map()
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (cards.has(path)) return res.writeHead(200, { 'content-type': TYPES['.html'] }).end(cards.get(path))
  try {
    const body = await readFile(join(ROOT, path))
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    console.warn('нет файла:', path)
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(8798, r))

const THEMES = {
  dark: {
    bg: '#0a0a0a',
    el: '#121212',
    fg: '#f5f5f2',
    fg2: '#a8a8a3',
    fg3: '#6b6b68',
    hair: 'rgb(245 245 242 / .1)',
    hover: 'rgb(245 245 242 / .24)',
    live: '#4ade80',
  },
  light: {
    bg: '#f5f4ef',
    el: '#eceae1',
    fg: '#14140f',
    fg2: '#57564e',
    fg3: '#8b897f',
    hair: 'rgb(20 20 15 / .12)',
    hover: 'rgb(20 20 15 / .3)',
    live: '#1f8a4c',
  },
}

const font = (family, file) =>
  ['cyrillic', 'latin']
    .map(
      (s) =>
        `@font-face{font-family:'${family}';src:url(/node_modules/@fontsource-variable/${file}/files/${file}-${s}-wght-normal.woff2) format('woff2');font-weight:100 900}`,
    )
    .join('')

const page = (t, w, h, body, extra = '') => `<!doctype html><meta charset="utf-8"><style>
${font('Inter', 'inter')}${font('Mono', 'jetbrains-mono')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{background:${t.bg};color:${t.fg};font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;font-feature-settings:'cv11'}
.card{position:relative;width:${w}px;height:${h}px;overflow:hidden;border:1px solid ${t.hair}}
.m{font-family:Mono,monospace;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:${t.fg3}}
.m2{color:${t.fg2}}
.row{display:flex;justify-content:space-between;gap:24px}
.h{font-weight:450;letter-spacing:-.045em;line-height:.96}
.p{color:${t.fg2};line-height:1.55}
.dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:${t.live};margin-right:8px;vertical-align:1px}
.num{font-weight:300;line-height:1;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:1px ${t.hover}}
.corner{position:absolute;width:12px;height:12px;border:1px solid ${t.hover}}
.tl{top:12px;left:12px;border-right:0;border-bottom:0}.br{bottom:12px;right:12px;border-left:0;border-top:0}
.shot{display:block;width:100%;height:100%;object-fit:cover;object-position:top left}
${extra}</style><div class="card">${body}</div>`

const pad = (n) => String(n).padStart(2, '0')
const TOTAL = cases.length

// ---------- превью ссылок ----------

const OG_HOME = {
  ru: {
    meta: 'LEXANDRO · санкт-петербург · удалённо',
    title: 'UX/UI-дизайнер<br><span>от макета<br>до кода.</span>',
    who: 'Алексей Свешников · дизайн-системы и сайты',
    status: 'открыт к проектам',
    size: 96,
  },
  en: {
    meta: 'LEXANDRO · saint petersburg · remote',
    title: 'UX/UI designer<br><span>from layout<br>to code.</span>',
    who: 'Alexey Sveshnikov · design systems and websites',
    status: 'open to projects',
    size: 90,
  },
  zh: {
    meta: 'LEXANDRO · 圣彼得堡',
    title: 'UX/UI 设计师，<br><span>从设计稿<br>到代码。</span>',
    who: 'Alexey Sveshnikov · ux/ui 与开发',
    status: '可接项目',
    size: 96,
    ls: 0,
  },
  ja: {
    meta: 'LEXANDRO · サンクトペテルブルク',
    title: 'UX/UI デザイナー。<br><span>デザインから<br>コードまで。</span>',
    who: 'Alexey Sveshnikov · ux/ui と開発',
    status: '案件受付中',
    size: 70,
    ls: 0,
  },
}

// Страница /ai/ по прямой ссылке для откликов: та же вёрстка, что у главной
const OG_AI = {
  ai: {
    meta: 'LEXANDRO · ии-кейсы',
    title: 'Четыре<br>проекта с ИИ.<br><span>Каждый решает<br>свою задачу.</span>',
    who: 'Алексей Свешников · голос, агенты, наставник',
    status: 'открыт к проектам',
    size: 88,
  },
  'ai-en': {
    meta: 'LEXANDRO · ai cases',
    title: 'Four projects<br>with AI.<br><span>Each one solves<br>its own job.</span>',
    who: 'Alexey Sveshnikov · voice, agents, mentor',
    status: 'open to projects',
    size: 88,
  },
}

// Главная: название крупно слева, фото в рамке сайта справа, статус внизу. Размер строки подбирается под ширину колонки
const ogHome = (t, l = OG_HOME.ru) =>
  page(
    t,
    1200,
    630,
    `
  <i class="corner tl" style="top:20px;left:20px;width:16px;height:16px"></i><i class="corner br" style="bottom:20px;right:20px;width:16px;height:16px"></i>
  <div class="row m" style="position:absolute;left:56px;right:56px;top:44px;font-size:19px;color:${t.fg2}"><span>${l.meta}</span><span></span></div>
  <div style="position:absolute;right:56px;top:84px;bottom:56px;aspect-ratio:4/5;border:1px solid ${t.hover};background:${t.el};overflow:hidden;box-shadow:0 24px 60px rgb(0 0 0/.5)">
    <img src="/public/me/photo.jpg" style="display:block;width:100%;height:100%;object-fit:cover;object-position:center top">
  </div>
  <div id="ogt" class="h" style="position:absolute;left:56px;top:96px;width:660px;font-size:${l.size}px;line-height:1.02;font-family:Inter,'Microsoft YaHei','Yu Gothic UI',sans-serif;letter-spacing:-.05em;${l.ls === 0 ? 'letter-spacing:0;line-height:1.12' : ''}">${l.title.replace('<span>', `<span style="color:${t.fg3}">`)}</div>
  <div style="position:absolute;left:56px;bottom:56px;width:660px;display:grid;gap:12px">
    <div class="m" style="font-size:19px;color:${t.fg2}">${l.who}</div>
    <div class="m" style="font-size:19px;color:${t.fg}"><i class="dot" style="width:8px;height:8px"></i>${l.status}</div>
  </div>
  <script>
  window.fit = () => {
    const a = document.getElementById('ogt')
    const box = 660, room = 372
    for (let s = parseFloat(a.style.fontSize); s >= 40 && (a.scrollWidth > box + 1 || a.offsetHeight > room); s -= 2) a.style.fontSize = s + 'px'
  }
  </script>`,
  )

// Превью кейса 1200×630: слева название и суть, справа сцена из шапки кейса на её подсветке.
// Нет вырезанной сцены — плитка кейса во весь правый край. Номера кейса нет: порядок на сайте меняется, картинка устаревает
const STAGE = await readFile(join(ROOT, 'src/content/stage.ts'), 'utf8')
const world = (slug) => {
  const m = STAGE.match(new RegExp(`^  '?${slug}'?: \\{ world: \\{ src: '([^']+)', color: '(#\\w+)'.*cut: true`, 'm'))
  return m && { src: `${m[1]}/hero.webp`, color: m[2] }
}
// Плитка с крупной надписью во всю ширину: обрезать нельзя
const WHOLE = new Set(['relay-desk'])
const ogCase = (t, c) => {
  const scene = world(c.slug)
  const tile = c.card ?? c.cover ?? c.thumb ?? c.shots[0]
  const left = 470
  return page(
    t,
    1200,
    630,
    `
  ${
    scene
      ? `<div style="position:absolute;inset:0;background:radial-gradient(620px 460px at 830px 300px,color-mix(in oklab,${scene.color} 62%,${t.bg}),transparent)"></div>
  <canvas id="ogc" style="position:absolute"></canvas><img id="ogi" src="/public${scene.src}" hidden>`
      : `<img src="/public${tile.src}" style="position:absolute;right:0;top:0;width:620px;height:630px;object-fit:${WHOLE.has(c.slug) ? 'contain' : 'cover'}">`
  }
  <div style="position:absolute;left:56px;top:52px;bottom:52px;width:${left}px;display:grid;grid-template-rows:1fr auto">
    <div id="ogb" style="align-self:center">
      <div id="ogt" class="h" style="font-size:84px;line-height:1">${c.title}</div>
      <div id="ogs" style="margin-top:22px;font-size:34px;font-weight:450;letter-spacing:-.025em;line-height:1.14;color:${t.fg2}">${c.tagline}</div>
    </div>
    <div style="font-size:24px;letter-spacing:-.01em;color:${t.fg2}"><b style="font-weight:600;color:${t.fg}">LEXANDRO</b>&ensp;${c.year}</div>
  </div>
  <script>
  /* Сцену вписываем по её непрозрачной части в правую область 552…1176 на 40…590 */
  const scene = () => {
    const img = document.getElementById('ogi'), out = document.getElementById('ogc')
    if (!img) return
    const w = img.naturalWidth, h = img.naturalHeight
    out.width = w; out.height = h
    const g = out.getContext('2d'); g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, w, h).data
    const cols = new Uint32Array(w), rows = new Uint32Array(h)
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (px[(y * w + x) * 4 + 3] > 140) { cols[x]++; rows[y]++ }
    const x0 = cols.findIndex((n) => n > 3), x1 = cols.findLastIndex((n) => n > 3), y0 = rows.findIndex((n) => n > 3), y1 = rows.findLastIndex((n) => n > 3)
    const k = Math.min(624 / (x1 - x0), 550 / (y1 - y0), 0.62)
    out.style.width = w * k + 'px'
    out.style.left = 864 - ((x0 + x1) / 2) * k + 'px'
    out.style.top = 315 - ((y0 + y1) / 2) * k + 'px'
  }
  /* Название в свою колонку: самое длинное слово целиком, вместе с сутью не выше 410 */
  window.fit = () => {
    scene()
    const a = document.getElementById('ogt'), b = document.getElementById('ogs'), box = document.getElementById('ogb')
    for (let s = 84; s >= 40 && (a.scrollWidth > ${left} || box.offsetHeight > 410); s -= 2) a.style.fontSize = s + 'px'
    for (let s = 34; s >= 24 && b.scrollWidth > ${left}; s -= 2) b.style.fontSize = s + 'px'
  }
  </script>`,
  )
}

// ---------- README профиля: колонка 830px, рендер в 2× ----------

const W = 830

const hero = (t) =>
  page(
    t,
    W,
    570,
    `
  <div style="position:absolute;inset:36px 40px;display:grid;grid-template-rows:auto 1fr auto auto">
    <div class="row m"><span style="display:grid;gap:8px"><span>${dict.hero.metaLeft[0]}</span><span class="m2">${dict.hero.metaLeft[1]}</span></span><span style="color:${t.fg}"><i class="dot"></i>${dict.contact.status}</span></div>
    <div class="h" style="align-self:center;margin-top:28px;font-size:60px">${dict.hero.title.join('<br>')}<br><span style="color:${t.fg2}">${dict.hero.accent.join('<br>')}</span></div>
    <div class="row" style="margin-top:12px;align-items:end">
      <p class="p" style="font-size:15px;max-width:520px">${dict.hero.body}</p>
      <div class="m" style="text-align:right;line-height:1.9">alexey sveshnikov<br>since 2025<br><span style="color:${t.fg}">TITAN-2 holding</span></div>
    </div>
    <div class="m" style="margin-top:26px;padding:11px 14px;border:1px solid ${t.hair};background:${t.el};display:flex;flex-wrap:wrap;gap:6px 16px;text-transform:lowercase;letter-spacing:.02em"><span>${dict.hero.ticker}</span>${dict.hero.tickerItems.map((x) => `<span style="color:${t.fg}"><i class="dot" style="width:4px;height:4px;margin-right:6px;vertical-align:2px"></i>${x}</span>`).join('')}</div>
  </div>`,
  )

const label = (t, left, right = '') =>
  page(
    t,
    W,
    64,
    `<div class="row m" style="position:absolute;inset:auto 0 16px;padding:0 2px"><span>${left}</span><span>${right}</span></div>`,
    `body{background:transparent}.card{border:0;border-bottom:1px solid ${t.hair}}`,
  )

const featured = (t, c) =>
  page(
    t,
    W,
    598,
    `
  <div style="position:absolute;inset:24px;display:grid;grid-template-rows:380px auto">
    <div style="border:1px solid ${t.hair};background:${t.el};overflow:hidden"><img class="shot" style="object-position:center" src="/public${(c.cover ?? c.thumb ?? c.shots[0]).src}"></div>
    <div style="padding-top:22px">
      <div class="row m"><span>${pad(c.index)} / ${pad(TOTAL)} · ${c.label}</span><span>${c.year}</span></div>
      <div class="h" style="font-size:38px;margin-top:14px;letter-spacing:-.035em;line-height:1.06">${c.title} <span style="color:${t.fg2}">· ${c.tagline}</span></div>
      <p class="p" style="font-size:14px;margin-top:10px;max-width:640px">${c.lead}</p>
    </div>
  </div>`,
  )

// Кейсы без превью-картинки: скрин живой сцены со страницы кейса (снимается с dev-сервера в _shots/profile)
const SCENE = { 'dice-bots': 'dice-bots' }
const half = (t, c, name) => {
  // Превью строки с сайта (окна браузера на фоне), а не голый скрин
  const scene = SCENE[c.slug] ? { src: `/_shots/profile/${SCENE[c.slug]}-${name}.png` } : null
  const cover = scene ?? c.thumb ?? c.shots[0]
  const media = cover
    ? `<div style="position:absolute;left:18px;top:18px;right:18px;height:261px;border:1px solid ${t.hair};background:${t.el};overflow:hidden"><img class="shot" style="object-position:${scene ? 'left top' : c.thumb ? 'center' : 'top left'}" src="${scene ? cover.src : '/public' + cover.src}"></div>`
    : `<div style="position:absolute;left:18px;top:18px;right:18px;height:261px;border:1px solid ${t.hair};background:${t.el};overflow:hidden">
         <i class="corner tl"></i><i class="corner br"></i>
         <div class="row m" style="position:absolute;top:14px;left:34px;right:34px;font-size:10px"><span>case ${pad(c.index)}</span><span>${c.year}</span></div>
         <div class="m" style="position:absolute;left:34px;bottom:24px;display:grid;gap:3px;text-transform:lowercase;letter-spacing:.02em;font-size:10px">${c.stack
           .slice(0, 4)
           .map((s) => `<span>· ${s}</span>`)
           .join('')}</div>
         <span class="num" style="position:absolute;right:-8px;bottom:-40px;font-size:190px">${pad(c.index)}</span>
       </div>`
  return page(
    t,
    405,
    391,
    `${media}
  <div style="position:absolute;left:18px;right:18px;bottom:22px">
    <div class="row m" style="font-size:10px"><span>${pad(c.index)} / ${pad(TOTAL)} · ${c.label}</span><span>${c.year}</span></div>
    <div class="h" style="font-size:26px;margin-top:12px;letter-spacing:-.03em;line-height:1.08">${c.title}</div>
    <div style="font-size:14px;color:${t.fg2};margin-top:4px">${c.tagline}</div>
  </div>`,
  )
}

// Стек по колонкам: услуги и теги из блока «Услуги» сайта, плюс то, что есть в стеке кейсов
const STACK = [
  ['design', ['UX/UI', 'Design systems', 'Design tokens', 'Figma, Auto Layout']],
  ['web', ['React, Next.js', 'TypeScript', 'Node.js', 'Tilda']],
  ['data', ['PostgreSQL', 'Supabase', 'pgvector', 'SQL functions']],
  ['ai', ['Telegram Bot API', 'AI agents', 'RAG', 'Bitrix24 CRM']],
  ['3d', ['Blender', 'Cycles', 'Video banners']],
]
const SERVICES = dict.services.map((x) => [x.code, x.title, x.text, x.tags])

// «Что я делаю»: один проект целиком, четыре шага, как на сайте (build)
const build = (t) =>
  page(
    t,
    W,
    500,
    `
  <div style="position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr">
    <div class="row" style="padding:28px 28px 24px;border-bottom:1px solid ${t.hair};align-items:end">
      <p class="p" style="font-size:16px;max-width:560px;color:${t.fg}">${dict.build.lead}</p>
      <div class="m" style="text-align:right;line-height:1.9;white-space:nowrap"><span style="color:${t.fg}"><i class="dot"></i>${dict.build.project}</span><br>4 steps</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr)">
      ${dict.build.steps
        .map(
          (x, i) => `<div style="padding:24px 22px 24px;display:grid;grid-template-rows:auto auto 1fr auto auto;gap:12px;${i ? `border-left:1px solid ${t.hair}` : ''}">
        <div class="m">0${i + 1} / ${x.code}</div>
        <div style="font-size:22px;letter-spacing:-.02em;line-height:1.1">${x.title}</div>
        <p class="p" style="font-size:12.5px;line-height:1.5">${x.text}</p>
        <div class="m" style="font-size:10px;line-height:1.5;text-transform:none;letter-spacing:.01em;color:${t.fg};padding-top:12px;border-top:1px solid ${t.hair}"><i class="dot" style="width:4px;height:4px;margin-right:6px;vertical-align:2px"></i>${x.fact}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;min-height:24px">${x.chips.map((c) => `<span class="m" style="font-size:10px;padding:4px 8px;border:1px solid ${t.hair};text-transform:lowercase;letter-spacing:.02em">${c}</span>`).join('')}</div>
      </div>`,
        )
        .join('')}
    </div>
  </div>`,
  )

// Три направления услуг, без цен
const services = (t) =>
  page(
    t,
    W,
    330,
    `
  <div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr)">
    ${SERVICES.map(
      (
        [k, title, text, tags],
        i,
      ) => `<div style="padding:28px 24px;display:grid;grid-template-rows:auto auto 1fr auto;gap:14px;${i ? `border-left:1px solid ${t.hair}` : ''}">
      <div class="m">0${i + 1} / ${k}</div>
      <div style="font-size:22px;letter-spacing:-.02em;line-height:1.15">${title}</div>
      <p class="p" style="font-size:13px;line-height:1.5">${text}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${tags.map((x) => `<span class="m" style="font-size:10px;padding:4px 8px;border:1px solid ${t.hair};text-transform:lowercase;letter-spacing:.02em">${x}</span>`).join('')}</div>
    </div>`,
    ).join('')}
  </div>`,
  )

// Две карточки-приглашения на сайт: темы и конструктор заявки
const LIME = '#c6ff3d'
const tryCard = (t, kind) => {
  // Темы сайта: главные экраны, снятые с dev-сервера (_shots/profile/theme-*.png)
  const THEME_TILES = ['dark', 'light', 'steel']
  const themes = `
    <div style="position:absolute;left:18px;top:18px;right:18px;height:261px;border:1px solid ${t.hair};background:${t.el};overflow:hidden;display:grid;grid-template-columns:repeat(3,1fr)">
      ${THEME_TILES.map(
        (x, i) => `<div style="position:relative;overflow:hidden;${i ? `border-left:1px solid ${t.hair}` : ''}">
        <img class="shot" style="object-position:left top" src="/_shots/profile/theme-${x}.png">
        <span class="m" style="position:absolute;left:8px;bottom:8px;font-size:9px;padding:3px 6px;background:${t.bg};color:${t.fg};text-transform:lowercase;letter-spacing:.02em;border:1px solid ${t.hair}">${x}</span>
      </div>`,
      ).join('')}
    </div>`
  const brief = `
    <div style="position:absolute;left:18px;top:18px;right:18px;height:261px;border:1px solid ${t.hair};background:${t.el};overflow:hidden;padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div style="display:grid;gap:6px;align-content:start">
        <div class="m" style="font-size:8px;margin-bottom:4px">${dict.contact.brief.pick}</div>
        ${dict.services
          .map(
            (x, i) =>
              `<div style="display:flex;gap:7px;align-items:center;font-size:10px;padding:7px 8px;border:1px solid ${i !== 1 ? t.fg : t.hair}"><i style="width:9px;height:9px;border:1px solid ${t.hover};${i !== 1 ? `background:${LIME};border-color:${LIME}` : ''}"></i>${x.title}</div>`,
          )
          .join('')}
      </div>
      <div style="display:grid;gap:7px;align-content:start">
        <div class="m" style="font-size:8px;margin-bottom:4px">${dict.contact.brief.route}</div>
        ${dict.process.steps.map((x, i) => `<div style="display:flex;gap:8px;font-size:10px;padding-bottom:5px;border-bottom:1px solid ${t.hair}"><span class="m" style="font-size:8px;color:${t.live}">0${i + 1}</span>${x.title}</div>`).join('')}
        <span style="margin-top:4px;font-family:Mono,monospace;font-size:8px;letter-spacing:.06em;text-transform:uppercase;text-align:center;padding:7px;background:${LIME};color:#0a0a0a">${dict.contact.brief.telegram}</span>
      </div>
    </div>`
  const [title, sub] =
    kind === 'themes'
      ? ['Try a theme', 'all themes, one set of tokens']
      : ['Brief in a minute', 'pick services, get a ready message']
  return page(
    t,
    405,
    391,
    `${kind === 'themes' ? themes : brief}
  <div style="position:absolute;left:18px;right:18px;bottom:22px">
    <div class="row m" style="font-size:10px"><span>try it · ${kind === 'themes' ? 'system' : 'contact'}</span><span>↗</span></div>
    <div class="h" style="font-size:26px;margin-top:12px;letter-spacing:-.03em;line-height:1.08">${title}</div>
    <div style="font-size:14px;color:${t.fg2};margin-top:4px">${sub}</div>
  </div>`,
  )
}
const stack = (t) =>
  page(
    t,
    W,
    200,
    `
  <div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr)">
    ${STACK.map(
      ([k, v], i) => `<div style="padding:28px 20px;${i ? `border-left:1px solid ${t.hair}` : ''}">
      <div class="m">0${i + 1} / ${k}</div>
      <div style="margin-top:20px;display:grid;gap:7px;font-size:14px">${v.map((x) => `<span>${x}</span>`).join('')}</div>
    </div>`,
    ).join('')}
  </div>`,
  )

const contact = (t) =>
  page(
    t,
    W,
    300,
    `
  <div style="position:absolute;inset:36px 40px;display:grid;grid-template-rows:auto 1fr auto">
    <div class="m">contact</div>
    <div class="h" style="align-self:center;font-size:60px">Have a project<br>in mind?</div>
    <div class="m m2" style="position:absolute;top:0;right:0">brief in a minute on the site ↗</div>
    <div class="row" style="align-items:end">
      <span style="font-size:22px;letter-spacing:-.02em;padding-bottom:6px;border-bottom:1px solid ${t.hover}">alexssveshnikov@gmail.com</span>
      <span class="m m2" style="text-align:right;line-height:1.9">telegram<br><span style="color:${t.fg}">@discode_group</span></span>
    </div>
  </div>`,
  )

// ---------- анимированная переписка для карточек автоматизаций (SVG, играет прямо в README) ----------

const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const STEP = 1.1 // секунда на сообщение
const TYPING = 0.9 // бот «печатает» перед ответом
const HOLD = 3 // вся переписка висит перед новым кругом

const chatSvg = (t, c, photo) => {
  const lines = c.preview.lines
  // Когда появляется каждое сообщение и когда перед ним начинает «печатать» бот
  let time = 0.6
  const at = lines.map((l) => {
    const typing = l.from === 'bot' ? time : null
    if (l.from === 'bot') time += TYPING
    const show = time
    time += STEP
    return { typing, show }
  })
  const total = time + HOLD
  const pct = (sec) => ((sec / total) * 100).toFixed(2)
  const keys = at
    .map(
      ({ typing, show }, i) => `
@keyframes m${i}{0%,${pct(show)}%{opacity:0;transform:translateY(8px)}${pct(show + 0.35)}%,94%{opacity:1;transform:none}100%{opacity:0}}
${typing !== null ? `@keyframes d${i}{0%,${pct(typing)}%{opacity:0}${pct(typing + 0.15)}%,${pct(show)}%{opacity:1}${pct(show + 0.05)}%,100%{opacity:0}}` : ''}`,
    )
    .join('')
  const media = (l) => {
    if (l.media === 'photo')
      return `<img src="${photo}" style="display:block;width:50px;height:62px;object-fit:cover;border-radius:6px;margin-bottom:5px"/>`
    if (l.media === 'products')
      return `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:6px">${(
        l.items || []
      )
        .slice(0, 3)
        .map(
          (x) =>
            `<div style="border:1px solid ${t.hair};background:${t.bg};padding:4px;font-size:8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis"><div style="height:22px;margin-bottom:3px;background:repeating-linear-gradient(135deg,${t.el} 0 3px,${t.hair} 3px 6px)"></div>${esc(x)}<div style="color:${t.live};font-size:7px;letter-spacing:.06em">IN STOCK</div></div>`,
        )
        .join('')}</div>`
    return ''
  }
  const bubbles = lines
    .map((l, i) => {
      const user = l.from === 'user'
      const wide = l.media === 'products'
      const bubble = `<div style="align-self:${user ? 'flex-end' : 'flex-start'};max-width:78%;${wide ? 'width:78%;' : ''}padding:6px 10px;border-radius:${user ? '12px 12px 3px 12px' : '12px 12px 12px 3px'};background:${user ? t.fg : t.bg};color:${user ? t.bg : t.fg};border:1px solid ${user ? 'transparent' : t.hair};font-size:11px;line-height:1.3;animation:m${i} ${total}s infinite both">${media(l)}${esc(l.text)}</div>`
      const dots =
        at[i].typing !== null
          ? `<div style="position:absolute;left:0;top:0;display:flex;gap:3px;padding:9px 10px;border-radius:12px 12px 12px 3px;background:${t.bg};border:1px solid ${t.hair};animation:d${i} ${total}s infinite both">${[
              0, 1, 2,
            ]
              .map(
                (k) =>
                  `<i style="width:4px;height:4px;border-radius:50%;background:${t.fg3};animation:dot .9s ${k * 0.15}s infinite"></i>`,
              )
              .join('')}</div>`
          : ''
      return `<div style="position:relative;display:flex;flex-direction:column">${dots}${bubble}</div>`
    })
    .join('')
  const bot = c.preview.bot || 'bot'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="405" height="391" viewBox="0 0 405 391">
<foreignObject x="0" y="0" width="405" height="391"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:405px;height:391px;box-sizing:border-box;background:${t.bg};border:1px solid ${t.hair};color:${t.fg};font-family:Inter,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased">
<style>${keys}
@keyframes dot{50%{transform:translateY(-2px);background:${t.fg}}}
.m{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:${t.fg3}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}</style>
<div style="position:absolute;left:18px;top:18px;right:18px;height:261px;box-sizing:border-box;border:1px solid ${t.hair};background:${t.el};display:flex;flex-direction:column">
  <div class="m" style="display:flex;align-items:center;gap:6px;padding:9px 12px;border-bottom:1px solid ${t.hair};text-transform:none;letter-spacing:.02em"><i style="width:12px;height:12px;border-radius:50%;border:1px solid ${t.hover}"></i>${esc(bot)}<i style="width:5px;height:5px;border-radius:50%;background:${t.live};margin-left:4px"></i>online</div>
  <div style="flex:1;display:flex;flex-direction:column;gap:5px;padding:9px 12px;overflow:hidden">${bubbles}</div>
</div>
<div style="position:absolute;left:18px;right:18px;bottom:22px">
  <div class="m" style="display:flex;justify-content:space-between"><span>${pad(c.index)} / ${pad(TOTAL)} · ${esc(c.label)}</span><span>${esc(c.year)}</span></div>
  <div style="font-size:26px;font-weight:450;letter-spacing:-.03em;line-height:1.08;margin-top:12px">${esc(c.title)}</div>
  <div style="font-size:14px;color:${t.fg2};margin-top:4px">${esc(c.tagline)}</div>
</div>
</div></foreignObject></svg>`
}

// ---------- обложки файлов Figma: две лучшие страницы в окнах на ровном тоне ----------

// Короткое имя в углу обложки. Нет в списке — название кейса
const SHORT = {
  'meeting-rooms': 'Бронирование',
  'meg-site': 'MEG',
  'prof-study': 'Профориентация',
}
// Тон фона: проекты ТИТАН-2 — их фирменный синий (снят с их же макетов), остальные — тёплый светлый
const TONES = {
  titan: { bg: '#0a4a9a', fg: '#ffffff', sub: 'rgb(255 255 255 / .6)', bar: '#f4f6fa' },
  base: { bg: '#e9e6df', fg: '#14140f', sub: 'rgb(20 20 15 / .5)', bar: '#f6f5f1' },
}
// Для окон берём экраны сайта целиком: без телефонных коллажей, обложек и «файла в Figma»
const pickShots = (c) =>
  c.shots.filter((s) => !/^(телефон|файл в figma|обложка)/i.test(s.caption)).slice(0, 2)

const figmaCover = (c) => {
  const tone = c.group === 'titan' ? TONES.titan : TONES.base
  const [front, back = front] = pickShots(c)
  // Высота окна — по пропорциям скрина: по ширине он влезает целиком, лишнее уходит за нижний край
  const win = (shot, x, y, w) => `
    <div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${Math.round((w * shot.h) / shot.w) + 46}px;background:${tone.bar};border-radius:14px 14px 0 0;overflow:hidden;box-shadow:0 40px 120px rgb(0 0 0 / .28),0 0 0 1px rgb(0 0 0 / .06)">
      <div style="height:46px;display:flex;align-items:center;gap:9px;padding:0 20px">
        <i style="width:12px;height:12px;border-radius:50%;background:rgb(0 0 0 / .13)"></i><i style="width:12px;height:12px;border-radius:50%;background:rgb(0 0 0 / .13)"></i><i style="width:12px;height:12px;border-radius:50%;background:rgb(0 0 0 / .13)"></i>
        <span style="margin:0 auto;width:34%;height:22px;border-radius:11px;background:rgb(0 0 0 / .06)"></span>
      </div>
      <img src="/public${shot.src}" style="display:block;width:100%;height:auto">
    </div>`
  return page(
    { ...THEMES.light, bg: tone.bg, hair: 'transparent' },
    1920,
    1080,
    `
  ${win(back, 820, 170, 1000)}
  ${win(front, 190, 300, 1080)}
  <div style="position:absolute;left:96px;top:78px;right:96px;display:flex;justify-content:space-between;align-items:baseline">
    <span class="h" style="font-size:54px;letter-spacing:-.03em;line-height:1;color:${tone.fg}">${SHORT[c.slug] ?? c.title}</span>
  </div>`,
  )
}

// ---------- съёмка ----------

// CHROME_PATH — если браузер Playwright лежит не там, где он его ищет (например, в облачной среде)
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
)
const shot = async (markup, w, h, out, scale = 1) => {
  const clear = markup.includes('body{background:transparent}')
  const path = `/card/${cards.size}`
  cards.set(path, markup)
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale })
  await p.goto(`http://localhost:8798${path}`, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(() => window.fit?.())
  await p.screenshot({ path: out, omitBackground: clear, ...(out.endsWith('.jpg') ? { quality: 88 } : {}) })
  await p.close()
}

export const PROFILE_CASES = [
  'parfumeria',
  'meeting-rooms',
  'mimimibot',
  'otrx',
  'food-assistants',
  'packaging-bots',
  'dice-bots',
  'meg-site',
  'osq',
  'svarnoy52',
  'ai-translator',
]

// Уменьшенное фото для вложения «photo» в переписке — прямо внутри SVG
let photoData = null
const photo = async () => {
  if (photoData) return photoData
  const p = await browser.newPage()
  await p.goto('http://localhost:8798/public/me/photo.jpg')
  photoData = await p.evaluate(() => {
    const i = document.querySelector('img')
    const c = Object.assign(document.createElement('canvas'), { width: 128, height: 160 })
    c.getContext('2d').drawImage(i, 0, 0, 128, 160)
    return c.toDataURL('image/jpeg', 0.8)
  })
  await p.close()
  return photoData
}

// OG_OUT — куда класть превью (для сравнения до/после), по умолчанию public/og
const OUT = process.env.OG_OUT ?? join(ROOT, 'public/og')
const mode = process.argv[2]
if (!mode || mode === 'og') {
  await mkdir(OUT, { recursive: true })
  // node tools/cards/render.mjs og slug,slug — только эти превью (кейсы, home, home-en, ai, ai-en), остальные не трогать
  const only = process.argv[3]?.split(',')
  const pages = { ...Object.fromEntries(Object.entries(OG_HOME).map(([l, copy]) => [l === 'ru' ? 'home' : `home-${l}`, copy])), ...OG_AI }
  for (const [name, copy] of Object.entries(pages).filter(([name]) => !only || only.includes(name)))
    await shot(ogHome(THEMES.dark, copy), 1200, 630, join(OUT, `${name}.png`))
  // Русским страницам своё превью, остальным языкам английское
  await mkdir(join(OUT, 'en'), { recursive: true })
  const queue = [cases, casesEn].flatMap((list, i) =>
    list.filter((c) => !only || only.includes(c.slug)).map((c) => [c, join(OUT, i ? 'en' : '', `${c.slug}.jpg`)]),
  )
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await shot(ogCase(THEMES.dark, job[0]), 1200, 630, job[1])
  }
  await Promise.all([worker(), worker(), worker(), worker()])
}
if (!mode || mode === 'profile') {
  await mkdir(PROFILE, { recursive: true })
  // В профиле не все кейсы, а витрина: главный крупно и пары карточек под ним.
  // Список и порядок — те же, что в README репозитория lexandro-design
  const [first, ...rest] = PROFILE_CASES.map((slug) => casesEn.find((c) => c.slug === slug))
  for (const [name, t] of Object.entries(THEMES)) {
    await shot(hero(t), W, 570, join(PROFILE, `hero-${name}.png`), 2)
    await shot(
      label(t, 'what I do', 'analysis · design · 3d · code'),
      W,
      64,
      join(PROFILE, `label-approach-${name}.png`),
      2,
    )
    await shot(build(t), W, 500, join(PROFILE, `build-${name}.png`), 2)
    await shot(label(t, 'services', 'design · web · automation'), W, 64, join(PROFILE, `label-services-${name}.png`), 2)
    await shot(services(t), W, 330, join(PROFILE, `approach-${name}.png`), 2)
    await shot(
      label(t, 'selected work', `${TOTAL} projects`),
      W,
      64,
      join(PROFILE, `label-works-${name}.png`),
      2,
    )
    await shot(label(t, 'stack'), W, 64, join(PROFILE, `label-stack-${name}.png`), 2)
    await shot(
      label(t, 'try it', 'live on the site'),
      W,
      64,
      join(PROFILE, `label-try-${name}.png`),
      2,
    )
    await shot(tryCard(t, 'themes'), 405, 391, join(PROFILE, `try-themes-${name}.png`), 2)
    await shot(tryCard(t, 'brief'), 405, 391, join(PROFILE, `try-brief-${name}.png`), 2)
    await shot(stack(t), W, 200, join(PROFILE, `stack-${name}.png`), 2)
    await shot(contact(t), W, 300, join(PROFILE, `contact-${name}.png`), 2)
    await shot(featured(t, first), W, 598, join(PROFILE, `case-${first.slug}-${name}.png`), 2)
    for (const c of rest) {
      // Кейсы с перепиской — живой чат в SVG, остальные — картинка
      if (c.preview?.kind === 'chat')
        await writeFile(join(PROFILE, `case-${c.slug}-${name}.svg`), chatSvg(t, c, await photo()))
      else await shot(half(t, c, name), 405, 391, join(PROFILE, `case-${c.slug}-${name}.png`), 2)
    }
  }
}
if (mode === 'figma') {
  const out = join(ROOT, '_shots/figma-covers')
  await mkdir(out, { recursive: true })
  for (const c of cases.filter((c) => pickShots(c).length))
    await shot(figmaCover(c), 1920, 1080, join(out, `${c.slug}.png`))
}
await browser.close()
server.close()
console.log('ok')
