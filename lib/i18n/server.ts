import { cookies, headers } from 'next/headers'
import { defaultLocale, dictionaries, isLocale, LOCALE_COOKIE, type Locale } from './config'

/**
 * Langue de la requête : cookie choisi par le visiteur, sinon la langue
 * préférée du navigateur, sinon le français.
 */
export function getLocale(): Locale {
  const fromCookie = cookies().get(LOCALE_COOKIE)?.value
  if (isLocale(fromCookie)) return fromCookie

  const accept = headers().get('accept-language') ?? ''
  for (const part of accept.split(',')) {
    const code = part.split(';')[0].trim().slice(0, 2).toLowerCase()
    if (isLocale(code)) return code
  }
  return defaultLocale
}

export function getDictionary(locale: Locale = getLocale()) {
  return dictionaries[locale]
}
