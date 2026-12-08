'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Globe } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { locales } from '@/lib/i18n/config'

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t, isPending } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (compact) {
    return (
      <div className="flex gap-1 rounded-lg bg-base-200 p-1" role="radiogroup" aria-label={t.language.label}>
        {locales.map((code) => (
          <button
            key={code}
            role="radio"
            aria-checked={locale === code}
            onClick={() => setLocale(code)}
            className="relative flex-1 rounded-md px-3 py-1.5 text-sm"
          >
            {locale === code && (
              <motion.span layoutId="lang-pill-mobile" className="absolute inset-0 rounded-md bg-base-100 shadow-sm" />
            )}
            <span className="relative">{t.language.names[code]}</span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.language.label}
        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm text-base-content/70 transition-colors hover:bg-base-200 hover:text-base-content"
      >
        <motion.span animate={{ rotate: isPending ? 360 : 0 }} transition={{ duration: 0.6, repeat: isPending ? Infinity : 0, ease: 'linear' }}>
          <Globe className="h-4 w-4" />
        </motion.span>
        <span className="font-medium uppercase">{locale}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute end-0 top-full z-50 mt-2 w-40 origin-top overflow-hidden rounded-lg border border-base-300 bg-base-100 p-1 shadow-soft"
          >
            {locales.map((code) => (
              <li key={code}>
                <button
                  role="option"
                  aria-selected={locale === code}
                  onClick={() => {
                    setLocale(code)
                    setOpen(false)
                  }}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-base-200"
                >
                  <span lang={code}>{t.language.names[code]}</span>
                  {locale === code && <Check className="h-4 w-4 text-primary" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
