'use client'

import { contacts } from '@/content/site'
import { asset } from '@/lib/asset'
import { useLocale } from '../useLocale'
import styles from './Footer.module.css'

const links = [
  { href: `mailto:${contacts.email}`, label: 'email' },
  { href: contacts.telegram, label: 'telegram' },
  { href: contacts.behance, label: 'behance' },
  { href: contacts.github, label: 'github' },
]

/** Подвал: кто и где, контакты, год */
export function Footer() {
  const { t } = useLocale()
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.col}>
          <span className={styles.primary}>{t.footer.line}</span>
          <span>{t.footer.place}</span>
        </div>
        <ul className={styles.links}>
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                {l.label}
              </a>
            </li>
          ))}
          {t.about.cv.file && (
            <li>
              <a href={asset(t.about.cv.file)} download={t.about.cv.file.split('/').pop()}>
                {t.about.cv.label}
              </a>
            </li>
          )}
        </ul>
        <div className={`${styles.col} ${styles.end}`}>
          <span className={styles.status}>
            <span className={styles.dot} />
            {t.nav.status}
          </span>
          <span>© 2026</span>
          <span>next.js · github pages</span>
        </div>
      </div>
    </footer>
  )
}
