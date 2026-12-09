'use client'

import { useCallback } from 'react'
import { useLanguage } from './LanguageProvider'
import { phrases } from './phrases'

/**
 * Traduction par phrase : le texte français sert de clé.
 *   const tr = useTr()
 *   tr('Ajouter une expérience')
 * Une phrase absente du dictionnaire reste en français.
 */
export function useTr() {
  const { locale } = useLanguage()
  return useCallback(
    (fr: string) => (locale === 'fr' ? fr : phrases[fr]?.[locale] ?? fr),
    [locale],
  )
}
