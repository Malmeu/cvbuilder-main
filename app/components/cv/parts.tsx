/* eslint-disable @next/next/no-img-element */
import React from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import type { Language, PersonalDetails } from '@/type'
import type { Block } from './types'

export const PRESENT = 'present'

function formatDate(value?: string) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(value)
  if (!match) return value
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1)
  return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
}

/** « janv. 2022 – mars 2024 », « janv. 2022 – Aujourd’hui »... */
export function formatPeriod(start?: string, end?: string) {
  const s = formatDate(start)
  const e = end === PRESENT ? 'Aujourd’hui' : formatDate(end)
  if (s && e) return `${s} – ${e}`
  return s || e
}

/**
 * Affiche un texte libre en respectant les retours à la ligne.
 * Les lignes commençant par « - », « • » ou « * » deviennent une liste à puces.
 */
export function RichText({
  text,
  className = '',
  bulletColor,
}: {
  text?: string
  className?: string
  bulletColor?: string
}) {
  if (!text?.trim()) return null
  const lines = text.split(/\r?\n/)
  const groups: { type: 'p' | 'ul'; lines: string[] }[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const bullet = /^[-•*]\s+/.test(line)
    const type = bullet ? 'ul' : 'p'
    const content = bullet ? line.replace(/^[-•*]\s+/, '') : line
    const last = groups[groups.length - 1]
    if (last && last.type === type && type === 'ul') last.lines.push(content)
    else groups.push({ type, lines: [content] })
  }
  return (
    <div className={className}>
      {groups.map((group, i) =>
        group.type === 'ul' ? (
          <ul key={i} className="mt-1 space-y-0.5">
            {group.lines.map((line, j) => (
              <li key={j} className="flex gap-2">
                <span
                  className="mt-[0.6em] h-[4px] w-[4px] shrink-0 rounded-full"
                  style={{ background: bulletColor ?? 'currentColor' }}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className={i > 0 ? 'mt-1' : ''}>
            {group.lines[0]}
          </p>
        )
      )}
    </div>
  )
}

export function Photo({
  personal,
  size,
  border,
}: {
  personal: { photoUrl?: string; frameShape?: PersonalDetails['frameShape'] }
  size: number
  border?: string
}) {
  if (!personal.photoUrl) return null
  const shape = personal.frameShape
  const radius = shape === 'square' ? '4px' : shape === 'rounded' ? '18%' : '9999px'
  return (
    <img
      src={personal.photoUrl}
      alt=""
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        borderRadius: radius,
        border,
        display: 'block',
      }}
    />
  )
}

export function contactItems(personal: PersonalDetails) {
  return [
    { key: 'email', icon: Mail, value: personal.email },
    { key: 'phone', icon: Phone, value: personal.phone },
    { key: 'address', icon: MapPin, value: personal.address },
  ].filter((item) => item.value?.trim())
}

const LEVELS: Record<string, number> = {
  notions: 1,
  débutant: 1,
  intermédiaire: 3,
  avancé: 4,
  courant: 4,
  bilingue: 5,
  'langue maternelle': 5,
}

export const languageLevels = ['Notions', 'Intermédiaire', 'Courant', 'Bilingue', 'Langue maternelle']

export function languageScore(language: Language) {
  return LEVELS[language.proficiency?.toLowerCase().trim()] ?? 0
}

export function LevelDots({ value, on, off }: { value: number; on: string; off: string }) {
  return (
    <span className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="inline-block h-[7px] w-[7px] rounded-full"
          style={{ background: i <= value ? on : off }}
        />
      ))}
    </span>
  )
}

/** Un titre de section suivi de ses éléments, ou rien si la section est vide. */
export function section(id: string, title: React.ReactNode, items: Block[]): Block[] {
  if (items.length === 0) return []
  return [{ id: `${id}-title`, node: title, keepWithNext: true }, ...items]
}

export function itemKey(prefix: string, id: string | undefined, index: number) {
  return `${prefix}-${id ?? index}`
}
