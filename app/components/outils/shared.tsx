'use client'

/** Éléments partagés par les outils : voix du navigateur, dictée, anneau de score. */
import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1] as const

export function speak(text: string, onEnd?: () => void, rate = 0.98) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.()
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'fr-FR'
  utterance.rate = rate
  const voices = window.speechSynthesis.getVoices()
  const voice =
    voices.find((v) => v.lang === 'fr-FR' && /google|amelie|thomas|audrey/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith('fr'))
  if (voice) utterance.voice = voice
  utterance.onend = () => onEnd?.()
  utterance.onerror = () => onEnd?.()
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}

export type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function createRecognition(): Recognition | null {
  if (typeof window === 'undefined') return null
  const Ctor = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
  return Ctor ? (new Ctor() as Recognition) : null
}

export function ScoreRing({ value, max = 100, label }: { value: number; max?: number; label?: string }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const ratio = max ? Math.max(0, Math.min(1, value / max)) : 0
  const color = ratio >= 0.7 ? '#059669' : ratio >= 0.5 ? '#d97706' : '#e11d48'
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="10" className="text-base-200" />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - ratio) }}
          transition={{ duration: 1.4, ease }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-4xl font-semibold tabular-nums"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring' }}
        >
          {value}
        </motion.span>
        <span className="text-xs text-base-content/50">{label ?? `/ ${max}`}</span>
      </div>
    </div>
  )
}

export const ui = {
  card: 'rounded-2xl border border-base-300 bg-base-100 p-6 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] sm:p-8',
  primaryBtn:
    'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-content shadow-[0_12px_30px_-10px_rgba(45,68,116,0.7)] transition-colors hover:bg-brand-800 disabled:opacity-50',
  ghostBtn:
    'inline-flex items-center justify-center gap-2 rounded-lg border border-base-300 px-5 py-3 text-sm font-medium transition-colors hover:border-base-content/30',
  input:
    'w-full rounded-lg border border-base-300 bg-base-100 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20',
  label: 'mb-1.5 block text-sm font-medium',
}
