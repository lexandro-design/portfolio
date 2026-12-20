import ru from './data/ai/ru.json'
import en from './data/ai/en.json'
import accents from './data/accents.json'
import type { Locale } from '@/i18n/config'

/**
 * Раздел «ИИ-кейсы»: четыре разбора с замерами, живая команда на первом экране, схемы.
 * Тексты и разметка блоков приходят готовыми из материалов кейсов (data/ai/{ru,en}.json),
 * цвета в разметке — переменные --ai-*, их задаёт AiPage.module.css от токенов темы.
 * Только русский и английский: китайской и японской версии разборов нет
 */
export const AI_LOCALES: Locale[] = ['ru', 'en']
export const hasAi = (l: Locale) => AI_LOCALES.includes(l)

export type AiFig = { v: string; l: string }
export type AiCase = {
  id: string
  kicker: string
  title: string
  lead: string
  body: string
  cta?: { title: string; text: string; btn: string }
}
export type AiData = {
  hero: { kicker: string; h1a: string; h1b: string; lead: string; go: string; all: string; live: string }
  index: { id: string; n: string; title: string; figs: AiFig[] }[]
  cases: AiCase[]
}

const DATA: Partial<Record<Locale, AiData>> = { ru, en }
export const getAi = (l: Locale) => DATA[l] ?? DATA.en!

/** Раздел разбора → кейс в общем списке: оттуда заявка «хочу такой же» и цвет */
export const AI_SLUG: Record<string, string> = {
  haiku: 'haiku',
  leads: 'lead-agent',
  office: 'ai-office',
  mentor: 'rag-mentor',
}

/** Цвет разбора: у кейса в общем списке он уже есть, у двух без цвета подобран в тон к ним */
const OWN: Record<string, string> = { 'lead-agent': '#5b9be0', 'rag-mentor': '#d9806a' }
const A: Record<string, string> = accents
export const aiColor = (id: string) => {
  const slug = AI_SLUG[id]
  return A[slug] ?? OWN[slug] ?? '#8a8cf0'
}

/** Подписи страницы, которых нет в материалах кейсов */
export const AI_UI: Record<'ru' | 'en', {
  nav: string
  back: string
  label: string
  cases: string
  meta: { title: string; description: string }
  teaser: { label: string; title: string; text: string; go: string }
  caseLink: string
  contact: { title: string; text: string; btn: string }
}> = {
  ru: {
    nav: 'ИИ-кейсы',
    back: 'Все кейсы',
    label: 'ИИ-кейсы',
    cases: 'Четыре разбора',
    meta: {
      title: 'ИИ-кейсы · голосовой помощник, агент заявок, офис агентов · LEXANDRO',
      description:
        'Четыре системы с ИИ: голосовой помощник Хайку, агент входящих заявок, офис ИИ-агентов и наставник для новичков. Схемы, живые демо и замеры с датами.',
    },
    teaser: {
      label: 'ИИ-кейсы · 4 разбора',
      title: 'Голос, агенты и наставник: как устроено и сколько намерено',
      text: 'Схемы, живая команда из лога и цифры с датами замеров.',
      go: 'Открыть разборы',
    },
    caseLink: 'Подробный разбор с замерами',
    contact: {
      title: 'Нужна такая система у вас?',
      text: 'Расскажите, что сейчас делается руками. Отвечу, что можно отдать агенту и что останется за человеком.',
      btn: 'Обсудить проект',
    },
  },
  en: {
    nav: 'AI cases',
    back: 'All cases',
    label: 'AI cases',
    cases: 'Four case studies',
    meta: {
      title: 'AI cases · voice assistant, request agent, agent office · LEXANDRO',
      description:
        'Four AI systems: the Haiku voice assistant, an inbound request agent, an office of AI agents and an onboarding mentor. Diagrams, live demos and dated measurements.',
    },
    teaser: {
      label: 'AI cases · 4 case studies',
      title: 'Voice, agents and a mentor: how they work and what was measured',
      text: 'Diagrams, a real command from the log and figures with measurement dates.',
      go: 'Open the case studies',
    },
    caseLink: 'Full case study with measurements',
    contact: {
      title: 'Want a system like this?',
      text: 'Tell me what is done by hand today. I will say what an agent can take over and what stays with a person.',
      btn: 'Discuss a project',
    },
  },
}
export const aiUi = (l: Locale) => AI_UI[l === 'ru' ? 'ru' : 'en']
