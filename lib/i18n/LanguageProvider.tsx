'use client'

import { createContext, useCallback, useContext, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { dictionaries, dirOf, LOCALE_COOKIE, type Dictionary, type Locale } from './config'

type LanguageContextValue = {
  locale: Locale
  dir: 'rtl' | 'ltr'
  t: Dictionary
  setLocale: (locale: Locale) => void
  isPending: boolean
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ initialLocale, children }: { initialLocale: Locale; children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.dir = dirOf(locale)
  }, [locale])

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
      setLocaleState(next)
      // Les composants serveur (métadonnées, pages) relisent le cookie.
      startTransition(() => router.refresh())
    },
    [router],
  )

  return (
    <LanguageContext.Provider value={{ locale, dir: dirOf(locale), t: dictionaries[locale], setLocale, isPending }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage doit être utilisé dans <LanguageProvider>')
  return ctx
}

/**
 * Textes propres à un composant, rangés à côté de lui :
 *   const L = useT({ fr: {...}, en: {...}, ar: {...} })
 */
export function useT<T>(dict: Record<'fr' | 'en' | 'ar', T>): T {
  return dict[useLanguage().locale]
}
