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

/** Порядок четырёх кейсов на обзоре /ai/ и в серии на страницах кейсов: тот же, что в подборке на главной */
export const AI_IDS = ['haiku', 'office', 'leads', 'mentor'] as const
export type AiId = (typeof AI_IDS)[number]
/** Кейс в общем списке → его разбор, если он из четырёх */
export const aiIdOf = (slug: string): AiId | undefined => AI_IDS.find((id) => AI_SLUG[id] === slug)

/** Цвет разбора — цвет кейса в общем списке */
const A: Record<string, string> = accents
export const aiColor = (id: string) => A[AI_SLUG[id]] ?? '#8a8cf0'

/** Подписи страницы, которых нет в материалах кейсов */
export const AI_UI: Record<'ru' | 'en', {
  nav: string
  back: string
  label: string
  cases: string
  meta: { title: string; description: string }
  teaser: { label: string; title: string; text: string; go: string }
  contact: { title: string; text: string; btn: string }
  /** Обзор /ai/: одна фраза, что это за раздел, и карточка на каждый кейс */
  overview: { kicker: string; h1a: string; h1b: string; lead: string; open: string; what: string; who: string }
  cards: Record<AiId, { name: string; tag: string; what: string; who: string; figs: { v: string; l: string }[] }>
  /** Серия на странице кейса */
  series: { label: string; here: string; all: string; study: string }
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
      label: 'ИИ-кейсы · 4 проекта',
      title: 'Голос, агенты и наставник: как устроено и сколько намерено',
      text: 'Схемы, живая команда из лога и цифры с датами замеров.',
      go: 'Все четыре проекта',
    },
    contact: {
      title: 'Нужна такая система у вас?',
      text: 'Расскажите, что сейчас делается руками. Отвечу, что можно отдать агенту и что останется за человеком.',
      btn: 'Обсудить проект',
    },
    overview: {
      kicker: '4 проекта · 2026',
      h1a: 'Четыре проекта с ИИ.',
      h1b: 'Каждый решает свою задачу.',
      lead: 'Голосовой помощник, агент входящих заявок, офис ИИ-агентов и наставник для новичков. У каждого своя страница: как устроен, демо и замеры с датами.',
      open: 'Открыть кейс',
      what: 'Что это',
      who: 'Кому подходит',
    },
    cards: {
      haiku: {
        name: 'Хайку',
        tag: 'голосовой помощник',
        what: 'Голосом включает свет и ставит таймеры, узнаёт, кто из жильцов говорит. Звук разбирает домашний компьютер, разговоры хранятся дома.',
        who: 'Дому, где умная колонка отвечает медленно, а разговоры не хочется отдавать на чужие серверы.',
        figs: [{ v: '0,36\u00a0с', l: 'от конца фразы до решения, медиана 146 команд' }],
      },
      leads: {
        name: 'Агент входящих заявок',
        tag: 'отбор заказов',
        what: 'Читает каналы с заказами и биржи, выкидывает мусор, оценивает остальное и присылает карточку. Клиенту пишет только человек.',
        who: 'Тем, у кого заявки разбросаны по каналам и биржам и читать всё руками некогда.',
        figs: [{ v: '261', l: 'карточка из 2\u00a0341 заявки дошла до людей' }],
      },
      office: {
        name: 'Офис ИИ-агентов',
        tag: 'команда агентов',
        what: 'Диспетчер раздаёт задачи 15 агентам, каждая с критерием готовности. Человеку остаются решения и всё, что нельзя отменить.',
        who: 'Тем, кто ведёт много задач с агентами сразу и теряет, кто что делает.',
        figs: [{ v: '867', l: 'задач через диспетчера, 809 закрыты «готово»' }],
      },
      mentor: {
        name: 'Наставник для новичков',
        tag: 'бот по регламентам',
        what: 'Отвечает новому сотруднику магазина по регламентам со ссылкой на пункт. Чего в базе нет, не придумывает, а передаёт методисту.',
        who: 'Магазину или сети, где новичка надо ввести в работу за первую неделю. Учебный проект.',
        figs: [{ v: '94\u00a0%', l: 'верных ответов на 50 вопросов, было 84\u00a0%' }],
      },
    },
    series: {
      label: 'ИИ-кейсы',
      here: 'вы здесь',
      all: 'Все четыре на одной странице',
      study: 'Разбор с замерами',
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
      label: 'AI cases · 4 projects',
      title: 'Voice, agents and a mentor: how they work and what was measured',
      text: 'Diagrams, a real command from the log and figures with measurement dates.',
      go: 'All four projects',
    },
    contact: {
      title: 'Want a system like this?',
      text: 'Tell me what is done by hand today. I will say what an agent can take over and what stays with a person.',
      btn: 'Discuss a project',
    },
    overview: {
      kicker: '4 projects · 2026',
      h1a: 'Four projects with AI.',
      h1b: 'Each one solves its own job.',
      lead: 'A voice assistant, an inbound request agent, an office of AI agents and an onboarding mentor. Each has its own page: how it works, a demo and dated measurements.',
      open: 'Open the case',
      what: 'What it is',
      who: 'Who it is for',
    },
    cards: {
      haiku: {
        name: 'Haiku',
        tag: 'voice assistant',
        what: 'Turns on the lights and sets timers by voice and knows which resident is speaking. Audio is processed on the home computer and conversations stay at home.',
        who: 'A home where the smart speaker is slow and conversations should not go to someone else’s servers.',
        figs: [{ v: '0.36\u00a0s', l: 'from the end of a phrase to a decision, median of 146 commands' }],
      },
      leads: {
        name: 'Inbound request agent',
        tag: 'order screening',
        what: 'Reads order channels and job boards, throws out the noise, scores the rest and sends a card. Only a person writes to the client.',
        who: 'Anyone whose requests are scattered across channels and boards with no time to read them all.',
        figs: [{ v: '261', l: 'cards out of 2,341 requests reached people' }],
      },
      office: {
        name: 'AI agent office',
        tag: 'agent team',
        what: 'A dispatcher hands tasks to 15 agents, each with a clear “done when”. A person keeps the decisions and anything that cannot be undone.',
        who: 'Anyone running many tasks with agents at once and losing track of who does what.',
        figs: [{ v: '867', l: 'tasks through the dispatcher, 809 closed as done' }],
      },
      mentor: {
        name: 'Onboarding mentor',
        tag: 'procedures bot',
        what: 'Answers a new shop employee from the procedures and cites the clause. What is not in the base it does not invent, it passes to a trainer.',
        who: 'A shop or a chain that has to bring a newcomer up to speed in the first week. A study project.',
        figs: [{ v: '94%', l: 'correct answers on 50 questions, was 84%' }],
      },
    },
    series: {
      label: 'AI cases',
      here: 'you are here',
      all: 'All four on one page',
      study: 'Case study with measurements',
    },
  },
}
export const aiUi = (l: Locale) => AI_UI[l === 'ru' ? 'ru' : 'en']
