'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

type Language = 'fr' | 'en'

interface CookieConsentProps {
  language?: Language
}

interface Translations {
  fr: {
    message: string
    accept: string
    more: string
  }
  en: {
    message: string
    accept: string
    more: string
  }
}

export default function CookieConsent({ language = 'fr' }: CookieConsentProps) {
  const [accepted, setAccepted] = useState(true)

  useEffect(() => {
    const cookieConsent = localStorage.getItem('cookieConsent')
    if (cookieConsent === null) {
      setAccepted(false)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true')
    setAccepted(true)
  }

  const text: Translations = {
    fr: {
      message: 'Nous utilisons des cookies pour assurer le bon fonctionnement du site et mesurer son audience.',
      accept: 'Accepter',
      more: 'En savoir plus',
    },
    en: {
      message: 'We use cookies to keep the site running smoothly and to measure its audience.',
      accept: 'Accept',
      more: 'Learn more',
    }
  }

  if (accepted) {
    return null
  }

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-xl border border-base-300 bg-base-100 px-5 py-4 shadow-soft">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-center text-sm text-base-content/70 sm:text-left">
          {text[language].message}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={handleAccept}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-content hover:bg-brand-800"
          >
            {text[language].accept}
          </button>
          <button
            onClick={() => setAccepted(true)}
            className="rounded-md p-2 text-base-content/50 hover:bg-base-200 hover:text-base-content"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
