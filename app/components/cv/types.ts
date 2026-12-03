import type { ReactNode } from 'react'
import type { Education, Experience, Hobby, Language, PersonalDetails, Skill } from '@/type'
import type { FontId } from './fonts'

export type TemplateId = 'moderne' | 'classique' | 'elegant' | 'minimal' | 'executif' | 'compact'

export type CVSettings = {
  template: TemplateId
  accent: string
  font: FontId
}

export type CVContent = {
  personal: PersonalDetails
  experiences: Experience[]
  educations: Education[]
  skills: Skill[]
  languages: Language[]
  hobbies: Hobby[]
}

export type CVColors = {
  accent: string
  accentSoft: string
  accentMuted: string
  accentDark: string
  text: string
  muted: string
  border: string
}

/**
 * Un bloc est la plus petite unité qui ne sera jamais coupée entre deux pages
 * (un titre de section, une expérience, une liste de compétences...).
 */
export type Block = {
  id: string
  node: ReactNode
  /** Garder ce bloc sur la même page que le suivant (ex. titre de section). */
  keepWithNext?: boolean
}

export type TemplateLayout = {
  /** Bandeau pleine largeur affiché uniquement en haut de la première page. */
  header?: ReactNode
  /** Blocs à répartir, par colonne (ex. { main: [...], side: [...] }). */
  columns: Record<string, Block[]>
}

export type PageFrameProps = {
  pageIndex: number
  header?: ReactNode
  /** Contenu déjà placé de chaque colonne pour cette page. */
  columns: Record<string, ReactNode>
  colors: CVColors
}

export type TemplateDef = {
  id: TemplateId
  name: string
  description: string
  usesPhoto: boolean
  build: (content: CVContent, colors: CVColors) => TemplateLayout
  Frame: (props: PageFrameProps) => JSX.Element
  /** Marge basse réservée sur chaque page, en px. */
  bottomPadding: number
}

export const PAGE_WIDTH = 794 // A4 à 96 dpi
export const PAGE_HEIGHT = 1123
