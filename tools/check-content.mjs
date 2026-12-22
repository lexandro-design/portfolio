// Проверка src/content/data перед сборкой. JSON правится руками и из админки,
// а TypeScript его формы не проверяет (данные приводятся через `as`), поэтому
// сломанная правка должна валить деплой здесь, пока на сайте остаётся старая версия.
// Запуск: node tools/check-content.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (p) => JSON.parse(readFileSync(new URL(`src/content/data/${p}`, root), 'utf8'))
const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)

const LOCALES = ['en', 'zh', 'ja']
const DIRECTIONS = ['design', 'web', 'ai']
const GROUPS = ['titan', 'entersales', 'freelance', 'own']
const PREVIEWS = ['flow', 'chat', 'inbox', 'search']

/** Чего не бывает в текстах кейсов: длинного тире и названий инструментов */
const BANNED = [/—/, /\bn8n\b/i, /claude/i, /openai|gpt|gemini|midjourney|flux/i]

const type = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v)
const str = (v) => typeof v === 'string'
const strs = (v) => Array.isArray(v) && v.every(str)

/** Словари других языков должны повторять форму русского: те же ключи и типы */
function sameShape(ref, val, where) {
  if (type(ref) !== type(val)) return fail(where, `ожидался ${type(ref)}, а тут ${type(val)}`)
  if (Array.isArray(ref)) {
    if (!ref.length) return
    // перевод накладывается по индексам, поэтому элемент сверяется со своим русским, а не с первым
    val.forEach((item, i) => sameShape(i < ref.length ? ref[i] : ref[0], item, `${where}[${i}]`))
  } else if (type(ref) === 'object') {
    for (const k of Object.keys(ref)) {
      if (!(k in val)) fail(where, `нет ключа «${k}»`)
      else sameShape(ref[k], val[k], `${where}.${k}`)
    }
    for (const k of Object.keys(val)) if (!(k in ref)) fail(where, `лишний ключ «${k}»`)
  }
}

function checkShot(s, where) {
  if (!s || !str(s.src) || typeof s.w !== 'number' || typeof s.h !== 'number') {
    return fail(where, 'у скриншота нужны src, w и h')
  }
  if (s.video !== undefined && (!str(s.video) || !s.video.endsWith('.mp4'))) {
    fail(where, 'video — путь к .mp4')
  }
  for (const src of [s.src, s.dark, s.video, s.live].filter(Boolean)) {
    if (!existsSync(new URL(`public${src}`, root))) fail(where, `нет файла public${src}`)
  }
  if (s.mobile) checkShot({ caption: '', ...s.mobile }, `${where}.mobile`)
}

function checkSections(sections, where) {
  if (!Array.isArray(sections)) return fail(where, 'sections должен быть списком')
  sections.forEach((s, i) => {
    if (!str(s?.title) || !strs(s?.body)) fail(`${where}[${i}]`, 'у раздела нужны title и body')
  })
}

function checkScheme(s, where) {
  if (s === undefined) return
  const steps = (list) => Array.isArray(list) && list.length > 0 && list.every((x) => str(x?.label))
  if (!str(s?.title)) return fail(where, 'нет title')
  if (s.kind === 'pipeline') {
    if (!steps(s.steps)) fail(where, 'steps — список шагов с label')
    if (s.loop && (!str(s.loop.title) || !steps(s.loop.steps))) fail(where, 'у loop нужны title и steps')
  } else if (s.kind === 'board') {
    if (!str(s.input?.label) || !str(s.hub?.label)) fail(where, 'у board нужны input и hub')
    if (!Array.isArray(s.groups) || !s.groups.every((g) => str(g.label) && strs(g.items))) fail(where, 'groups — {label, items}')
    if (!strs(s.results) || !strs(s.rules)) fail(where, 'results и rules — списки строк')
  } else fail(where, 'kind — pipeline или board')
}

function checkPreview(p, where) {
  if (p === undefined) return
  if (!PREVIEWS.includes(p?.kind)) return fail(where, `kind должен быть одним из ${PREVIEWS}`)
  if (p.kind === 'flow' && !strs(p.steps)) fail(where, 'steps — список строк')
  if (
    p.kind === 'chat' &&
    !p.lines?.every((l) => ['user', 'bot'].includes(l.from) && str(l.text))
  ) {
    fail(where, 'в lines у каждой реплики нужны from (user/bot) и text')
  }
  if (p.kind === 'chat' && p.bot !== undefined && !str(p.bot)) fail(where, 'bot — строка')
  const MEDIA = ['photo', 'products', 'booking', 'drawing']
  if (
    p.kind === 'chat' &&
    !p.lines?.every((l) => l.media === undefined || MEDIA.includes(l.media))
  ) {
    fail(where, `media — одно из ${MEDIA}`)
  }
  if (p.kind === 'inbox' && (!strs(p.columns) || !Array.isArray(p.mails))) {
    fail(where, 'нужны columns и mails')
  }
  if (p.kind === 'search' && (!str(p.query) || !strs(p.results)))
    fail(where, 'нужны query и results')
}

// Словари
const ru = read('dict/ru.json')
for (const l of LOCALES) sameShape(ru, read(`dict/${l}.json`), `dict/${l}`)

// Кейсы
const cases = read('cases.json')
const slugs = new Set()
cases.forEach((c, i) => {
  const at = `cases[${i}]${c?.slug ? ` (${c.slug})` : ''}`
  for (const k of ['slug', 'title', 'tagline', 'lead', 'label', 'client', 'year']) {
    if (!str(c[k]) || !c[k].trim()) fail(at, `пустое поле ${k}`)
  }
  if (str(c.slug) && !/^[a-z0-9-]+$/.test(c.slug)) fail(at, 'slug — только a-z, 0-9 и дефис')
  if (slugs.has(c.slug)) fail(at, `slug «${c.slug}» повторяется`)
  slugs.add(c.slug)
  if (
    !Array.isArray(c.directions) ||
    !c.directions.length ||
    !c.directions.every((d) => DIRECTIONS.includes(d))
  ) {
    fail(at, `directions — непустой список из ${DIRECTIONS}`)
  }
  if (!GROUPS.includes(c.group)) fail(at, `group должен быть одним из ${GROUPS}`)
  if (!strs(c.stack)) fail(at, 'stack — список строк')
  checkSections(c.sections, `${at}.sections`)
  if (!Array.isArray(c.shots)) fail(at, 'shots должен быть списком')
  else c.shots.forEach((s, j) => checkShot(s, `${at}.shots[${j}]`))
  if (c.thumb) checkShot(c.thumb, `${at}.thumb`)
  if (c.card) checkShot(c.card, `${at}.card`)
  if (c.logo && !existsSync(`public${c.logo.src}`)) fail(`${at}.logo`, `нет файла ${c.logo.src}`)
  if (c.cover) checkShot(c.cover, `${at}.cover`)
  checkPreview(c.preview, `${at}.preview`)
  checkScheme(c.scheme, `${at}.scheme`)
  if (c.link && (!str(c.link.href) || !str(c.link.label))) fail(at, 'у link нужны href и label')
  if (c.credit && (!str(c.credit.href) || !str(c.credit.handle)))
    fail(at, 'у credit нужны href и handle')
})

// Переводы кейсов
for (const l of LOCALES) {
  for (const [slug, t] of Object.entries(read(`cases-i18n/${l}.json`))) {
    const at = `cases-i18n/${l}.${slug}`
    if (!slugs.has(slug)) fail(at, 'такого кейса нет в cases.json')
    for (const k of ['tagline', 'lead', 'client']) if (!str(t[k])) fail(at, `нет поля ${k}`)
    checkSections(t.sections, `${at}.sections`)
    if (!strs(t.captions)) fail(at, 'captions — список строк')
    checkPreview(t.preview, `${at}.preview`)
    checkScheme(t.scheme, `${at}.scheme`)
    // Схема в переводе обязательна: иначе на чужом языке осталась бы русская
    if (cases.find((c) => c.slug === slug)?.scheme && !t.scheme) fail(at, 'нет перевода scheme')
  }
}

// Русские слова в стеке переводятся словарём cases-i18n/stack.json
const stackCopy = read('cases-i18n/stack.json')
for (const s of new Set(cases.flatMap((c) => c.stack))) {
  if (!/[а-яё]/i.test(s)) continue
  for (const l of LOCALES) if (!str(stackCopy[s]?.[l])) fail('cases-i18n/stack', `нет перевода «${s}» на ${l}`)
}

// Раскрытие кейсов (showcase.json): у каждого кейса есть, кадры по номеру существуют,
// переводы той же формы — иначе на чужом языке тихо остался бы русский текст
const show = read('showcase.json')
const shape = (a, b) =>
  typeof a !== 'object' || a === null
    ? typeof a === typeof b
    : Array.isArray(a)
      ? Array.isArray(b) && a.length === b.length && a.every((v, i) => shape(v, b[i]))
      : !!b && typeof b === 'object' && Object.keys(a).every((k) => shape(a[k], b[k]))
for (const c of cases) {
  const s = show[c.slug]
  if (!s) {
    fail(`showcase.${c.slug}`, 'нет раскрытия')
    continue
  }
  if (!str(s.brief?.task) || !str(s.brief?.result) || !s.brief?.did?.length) {
    fail(`showcase.${c.slug}`, 'brief: нужны task, did, result')
  }
  // Роль и ход работы необязательны, но пустыми не бывают: нет факта, нет и поля
  if (s.brief?.role !== undefined && (!str(s.brief.role) || !s.brief.role.trim())) {
    fail(`showcase.${c.slug}`, 'brief.role — непустая строка')
  }
  if (s.brief?.process !== undefined && (!strs(s.brief.process) || !s.brief.process.length)) {
    fail(`showcase.${c.slug}`, 'brief.process — непустой список строк')
  }
  for (const v of [s.brief?.role, ...(s.brief?.process ?? [])]) {
    if (!str(v)) continue
    for (const re of BANNED) if (re.test(v)) fail(`showcase.${c.slug}`, `в тексте «${v.slice(0, 40)}» запрещённое: ${re}`)
  }
  const refs = s.blocks.flatMap((b) => [
    ...['pages', 'steps', 'cards', 'items'].flatMap((k) =>
      (b[k] ?? []).map((p) => p.shot).filter((n) => typeof n === 'number'),
    ),
    ...(typeof b.shot === 'number' ? [b.shot] : []),
    ...(b.pairs ?? []).flatMap((p) => [p.a, p.b]),
  ])
  for (const n of refs) if (!c.shots[n]) fail(`showcase.${c.slug}`, `нет кадра ${n}`)
  for (const l of LOCALES) {
    const tr = read(`showcase-i18n/${l}.json`)[c.slug]
    if (!shape(s, tr)) fail(`showcase-i18n/${l}.${c.slug}`, 'форма не совпадает с русской')
  }
}

// Контакты
const site = read('site.json')
for (const k of ['email', 'telegram', 'telegramHandle', 'github', 'behance']) {
  if (!str(site.contacts?.[k])) fail('site.contacts', `нет поля ${k}`)
}
if (!str(site.coords)) fail('site', 'нет поля coords')
for (const k of ['brief', 'palette', 'sandbox', 'steel', 'calm']) {
  if (typeof site.features?.[k] !== 'boolean') fail('site.features', `${k} — true или false`)
}
if (!['dark', 'light', 'steel', 'space'].includes(site.defaultTheme)) {
  fail('site', 'defaultTheme — dark, light, steel или space')
}
const accents = site.sandbox?.accents
if (
  !Array.isArray(accents) ||
  !accents.length ||
  !accents.every((c) => /^#[0-9a-f]{6}$/i.test(c))
) {
  fail('site.sandbox', 'accents — непустой список цветов вида #aabbcc')
}

// Сцены кейсов (scenes/<slug>.json): у кейса из cases.json, не пустые, без тире и упоминаний
// инструментов в текстах; перевод, если он есть, той же формы, что русский
const sceneDir = new URL('src/content/data/scenes/', root)
const sceneFiles = readdirSync(sceneDir).filter((f) => f.endsWith('.json'))
const sceneCopy = Object.fromEntries(LOCALES.map((l) => [l, read(`scenes-i18n/${l}.json`)]))
const walk = (v, where) => {
  if (str(v)) {
    for (const re of BANNED) if (re.test(v)) fail(where, `в тексте «${v.slice(0, 40)}» запрещённое: ${re}`)
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`))
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${where}.${k}`)
}
for (const f of sceneFiles) {
  const slug = f.replace(/\.json$/, '')
  const s = read(`scenes/${f}`)
  if (!slugs.has(slug)) fail(`scenes/${f}`, 'такого кейса нет в cases.json')
  if (Object.keys(s).length === 0) continue
  walk(s, `scenes/${slug}`)
  for (const l of LOCALES) {
    const tr = sceneCopy[l][slug]
    if (tr) sameShape(s, tr, `scenes-i18n/${l}.${slug}`)
  }
}

if (errors.length) {
  console.error(`Контент не прошёл проверку (${errors.length}):\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Контент в порядке: ${cases.length} кейсов, ${LOCALES.length + 1} языка`)
