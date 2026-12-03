'use client'

import { useMemo } from 'react'
import PaginatedDocument from './PaginatedDocument'
import { cvFonts } from './fonts'
import { templates } from './templates'
import { buildColors } from './theme'
import type { CVContent, CVSettings } from './types'

type Props = {
  content: CVContent
  settings: CVSettings
  /** Facteur d’échelle de l’aperçu (1 = taille réelle). */
  scale: number
  onPageCountChange?: (count: number) => void
}

/** CV classique : choisit le modèle et délègue la pagination à PaginatedDocument. */
export default function PaginatedCV({ content, settings, scale, onPageCountChange }: Props) {
  const template = templates[settings.template] ?? templates.moderne
  const colors = useMemo(() => buildColors(settings.accent), [settings.accent])
  const layout = useMemo(() => template.build(content, colors), [template, content, colors])
  return (
    <PaginatedDocument
      layout={layout}
      Frame={template.Frame}
      bottomPadding={template.bottomPadding}
      colors={colors}
      fontClass={(cvFonts[settings.font] ?? cvFonts.inter).className}
      scale={scale}
      onPageCountChange={onPageCountChange}
    />
  )
}
