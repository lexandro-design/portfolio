'use client'

import Link from 'next/link'
import { useEffect, type MouseEvent } from 'react'
import { contacts, features } from '@/content/site'
import { HTML_LANG, localePath } from '@/i18n/config'
import { Button } from '@/components/ui/Button'
import { PaletteButton } from '../CommandPalette/CommandPalette'
import { CalmToggle } from '../CalmToggle'
import { LangSwitch } from '../LangSwitch'
import { Logo } from './Logo'
import { MobileMenu } from '../MobileMenu'
import { ScrollProgress } from '../ScrollProgress'
import { ThemeSwitch } from '../ThemeSwitch'
import { useLocale } from '../useLocale'
import styles from './Nav.module.css'

/**
 * Шапка: логотип, разделы, статус, язык, тема, «написать».
 * Уже 1024 разделы уходят в меню. Живёт в общем layout, поэтому язык
 * узнаёт из адреса, а не из пропсов.
 */
export function Nav() {
  const { locale, rest, t } = useLocale()
  const links = [
    { href: localePath(locale, '/#works'), label: t.nav.works },
    { href: localePath(locale, '/#services'), label: t.nav.services },
    { href: localePath(locale, '/#process'), label: t.sections.process.label },
    { href: localePath(locale, '/#about'), label: t.nav.about },
    { href: localePath(locale, '/#contact'), label: t.nav.contact },
  ]

  // После перехода между языками без перезагрузки <html lang> обновляем сами
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale]
  }, [locale])

  // В кейсе «написать» открывает Telegram с тем же готовым текстом, что кнопка внизу страницы
  const prefill = (e: MouseEvent) => {
    const ready = document.querySelector<HTMLAnchorElement>('[data-case] a[href*="t.me/"][href*="?text="]')
    const link = (e.target as Element).closest('a')
    if (link) link.href = ready?.href ?? contacts.telegram
  }

  return (
    <header className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Logo href={localePath(locale, '/')} />

        <nav className={styles.links} aria-label={t.nav.sections}>
          {links.map((item) => (
            <Link key={item.href} href={item.href} className={styles.link}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.side}>
          <span className={styles.status}>
            <span className={styles.dot} />
            {t.nav.status}
          </span>
          {features.palette && <PaletteButton label={t.nav.search} />}
          <CalmToggle t={t.nav.calm} place="nav" />
          <span className={styles.lang}>
            <LangSwitch locale={locale} rest={rest} label={t.nav.language} />
          </span>
          <span className={styles.theme}>
            <ThemeSwitch labels={t.nav.themes} label={t.nav.theme} />
          </span>
          <span className={styles.write} onClickCapture={prefill}>
            <Button href={contacts.telegram} external className={styles.cta}>
              {t.nav.write}
            </Button>
          </span>
          <MobileMenu links={links} locale={locale} rest={rest} t={t.nav} cv={t.about.cv} />
        </div>
      </div>
      <ScrollProgress />
    </header>
  )
}
