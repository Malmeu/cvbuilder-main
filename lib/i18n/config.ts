import fr from './fr'
import en from './en'
import ar from './ar'
import type { Dictionary } from './fr'

export const locales = ['fr', 'en', 'ar'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'fr'
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const dictionaries: Record<Locale, Dictionary> = { fr, en, ar }

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}

export function dirOf(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr'
}

export type { Dictionary }
