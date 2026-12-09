'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export default function CookieConsent() {
  const [accepted, setAccepted] = useState(true)
  const { t } = useLanguage()

  useEffect(() => {
    if (localStorage.getItem('cookieConsent') === null) {
      setAccepted(false)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true')
    setAccepted(true)
  }

  return (
    <AnimatePresence>
      {!accepted && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-xl border border-base-300 bg-base-100/95 px-5 py-4 shadow-soft backdrop-blur"
        >
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-center text-sm text-base-content/70 sm:text-start">{t.cookie.message}</p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleAccept}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-content hover:bg-brand-800"
              >
                {t.cookie.accept}
              </button>
              <button
                onClick={() => setAccepted(true)}
                className="rounded-md p-2 text-base-content/50 hover:bg-base-200 hover:text-base-content"
                aria-label={t.cookie.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
