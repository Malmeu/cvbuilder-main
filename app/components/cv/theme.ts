import type { CVColors } from './types'

export const accentPalette = [
  { name: 'Marine', value: '#1e3a5f' },
  { name: 'Bleu', value: '#1d4ed8' },
  { name: 'Pétrole', value: '#0f766e' },
  { name: 'Sapin', value: '#166534' },
  { name: 'Bordeaux', value: '#881337' },
  { name: 'Prune', value: '#5b2a86' },
  { name: 'Ocre', value: '#a16207' },
  { name: 'Ardoise', value: '#334155' },
  { name: 'Noir', value: '#111827' },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function toHex([r, g, b]: [number, number, number]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

/** Mélange une couleur avec une autre (t = part de la seconde, entre 0 et 1). */
function mix(a: string, b: string, t: number) {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  return toHex([0, 1, 2].map((i) => ca[i] + (cb[i] - ca[i]) * t) as [number, number, number])
}

export function buildColors(accent: string): CVColors {
  const safe = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent) ? accent : accentPalette[0].value
  return {
    accent: safe,
    accentSoft: mix(safe, '#ffffff', 0.93),
    accentMuted: mix(safe, '#ffffff', 0.7),
    accentDark: mix(safe, '#000000', 0.35),
    text: '#1f2937',
    muted: '#6b7280',
    border: '#e5e7eb',
  }
}
