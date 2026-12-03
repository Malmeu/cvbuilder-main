import { Inter, Lora, Montserrat } from 'next/font/google'

// Polices proposées pour les CV. Chargées une fois, appliquées par classe sur chaque page.
const inter = Inter({ subsets: ['latin'], display: 'swap' })
const lora = Lora({ subsets: ['latin'], display: 'swap' })
const montserrat = Montserrat({ subsets: ['latin'], display: 'swap' })

export const cvFonts = {
  inter: { label: 'Inter', hint: 'Moderne', className: inter.className },
  lora: { label: 'Lora', hint: 'Élégante', className: lora.className },
  montserrat: { label: 'Montserrat', hint: 'Affirmée', className: montserrat.className },
} as const

export type FontId = keyof typeof cvFonts
