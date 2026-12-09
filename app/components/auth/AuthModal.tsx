'use client'

import { useTr } from '@/lib/i18n/useTr'

import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import { useState } from 'react'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  defaultView?: 'signin' | 'signup'
}

export default function AuthModal({ isOpen, onClose, defaultView = 'signin' }: AuthModalProps) {
  const tr = useTr()
  const [view, setView] = useState<'signin' | 'signup'>(defaultView)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative z-50 w-full max-w-lg px-4"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      >
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="relative p-6">
            <button
              onClick={onClose}
              aria-label={tr('Fermer')}
              className="absolute top-4 end-4 p-2 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <AnimatePresence mode="wait">
              {view === 'signin' ? (
                <motion.div
                  key="signin"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <SignInForm onClose={onClose} />
                  <p className="text-center mt-6 text-sm">
                    <span className="text-gray-500">{tr("Pas encore de compte ?")}</span>{' '}
                    <button
                      onClick={() => setView('signup')}
                      className="text-primary hover:underline font-medium"
                    >
                      {tr("Inscrivez-vous")}
                    </button>
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <SignUpForm onClose={onClose} />
                  <p className="text-center mt-6 text-sm">
                    <span className="text-gray-500">{tr('Déjà un compte ?')}</span>{' '}
                    <button
                      onClick={() => setView('signin')}
                      className="text-primary hover:underline font-medium"
                    >
                      {tr("Connectez-vous")}
                    </button>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
