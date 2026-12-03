'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Block, CVColors, PAGE_HEIGHT, PAGE_WIDTH, PageFrameProps, TemplateLayout } from './types'

type PageAssignment = Record<string, string[]>

type Props = {
  layout: TemplateLayout
  Frame: (props: PageFrameProps) => JSX.Element
  /** Marge basse réservée sur chaque page, en px. */
  bottomPadding: number
  colors: CVColors
  fontClass: string
  /** Facteur d’échelle de l’aperçu (1 = taille réelle). */
  scale: number
  onPageCountChange?: (count: number) => void
}

/**
 * Répartit les blocs d’un modèle sur autant de pages A4 que nécessaire.
 *
 * 1. Tous les blocs sont rendus hors écran, à taille réelle, dans le cadre du modèle.
 * 2. On mesure la hauteur de chaque bloc et la position de départ de chaque colonne.
 * 3. Chaque colonne est remplie page par page ; un bloc qui ne tient plus passe à la page suivante.
 *
 * Les pages sont rendues deux fois : une version mise à l’échelle pour l’aperçu,
 * et une version taille réelle (hors écran) utilisée pour l’impression et l’export PDF.
 */
export default function PaginatedDocument({
  layout,
  Frame,
  bottomPadding,
  colors,
  fontClass,
  scale,
  onPageCountChange,
}: Props) {
  const columnKeys = useMemo(() => Object.keys(layout.columns), [layout])

  const blocks = useMemo(() => {
    const map = new Map<string, Block>()
    for (const key of columnKeys) for (const block of layout.columns[key]) map.set(block.id, block)
    return map
  }, [layout, columnKeys])

  const measureRef = useRef<HTMLDivElement>(null)
  const [pages, setPages] = useState<PageAssignment[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const compute = useCallback(() => {
    const root = measureRef.current
    if (!root) return
    const first = root.querySelector<HTMLElement>('[data-measure="first"]')
    const next = root.querySelector<HTMLElement>('[data-measure="next"]')
    if (!first || !next) return

    const startOf = (page: HTMLElement, col: string) => {
      const marker = page.querySelector<HTMLElement>(`[data-col-start="${col}"]`)
      if (!marker) return 0
      return marker.getBoundingClientRect().top - page.getBoundingClientRect().top
    }

    const heights: Record<string, number> = {}
    first.querySelectorAll<HTMLElement>('[data-block]').forEach((el) => {
      heights[el.dataset.block as string] = el.getBoundingClientRect().height
    })

    const perColumn: Record<string, string[][]> = {}
    for (const col of columnKeys) {
      const ids = layout.columns[col].map((b) => b.id)
      const availFirst = PAGE_HEIGHT - startOf(first, col) - bottomPadding
      const availNext = PAGE_HEIGHT - startOf(next, col) - bottomPadding
      const colPages: string[][] = [[]]
      let used = 0
      let avail = availFirst
      ids.forEach((id, i) => {
        const h = heights[id] ?? 0
        const keep = blocks.get(id)?.keepWithNext && i + 1 < ids.length
        const need = keep ? h + (heights[ids[i + 1]] ?? 0) : h
        if (used + need > avail + 0.5 && colPages[colPages.length - 1].length > 0) {
          colPages.push([])
          used = 0
          avail = availNext
        }
        colPages[colPages.length - 1].push(id)
        used += h
      })
      perColumn[col] = colPages
    }

    const count = Math.max(1, ...columnKeys.map((col) => perColumn[col].length))
    const result: PageAssignment[] = Array.from({ length: count }, (_, p) => {
      const page: PageAssignment = {}
      for (const col of columnKeys) page[col] = perColumn[col][p] ?? []
      return page
    })

    setPages((prev) => (JSON.stringify(prev) === JSON.stringify(result) ? prev : result))
  }, [layout, columnKeys, blocks, bottomPadding])

  useLayoutEffect(() => {
    compute()
  }, [compute, fontClass, mounted])

  // Recalcule quand une image ou une police finit de charger et change une hauteur.
  useEffect(() => {
    const root = measureRef.current
    if (!root) return
    const observer = new ResizeObserver(() => compute())
    root.querySelectorAll('[data-block]').forEach((el) => observer.observe(el))
    document.fonts?.ready.then(() => compute())
    return () => observer.disconnect()
  }, [compute, mounted])

  useEffect(() => {
    onPageCountChange?.(Math.max(pages.length, 1))
  }, [pages.length, onPageCountChange])

  const wrap = (id: string) => {
    const block = blocks.get(id)
    if (!block) return null
    return (
      <div key={id} data-block={id} style={{ display: 'flow-root', flex: 'none' }}>
        {block.node}
      </div>
    )
  }

  const renderPage = (assignment: PageAssignment | null, index: number, extra?: Record<string, string>) => {
    const columns: Record<string, React.ReactNode> = {}
    for (const col of columnKeys) {
      const ids = assignment ? assignment[col] ?? [] : layout.columns[col].map((b) => b.id)
      columns[col] = (
        <>
          <div data-col-start={col} style={{ height: 0 }} />
          {ids.map(wrap)}
        </>
      )
    }
    return (
      <div
        {...extra}
        className={`cv-page ${fontClass}`}
        style={{
          width: PAGE_WIDTH,
          height: PAGE_HEIGHT,
          overflow: 'hidden',
          position: 'relative',
          background: '#ffffff',
          fontSize: 13,
          lineHeight: 1.5,
          color: colors.text,
          textAlign: 'left',
        }}
      >
        <Frame
          pageIndex={index}
          header={index === 0 ? layout.header : undefined}
          columns={columns}
          colors={colors}
        />
      </div>
    )
  }

  const emptyAssignment = useMemo(() => {
    const page: PageAssignment = {}
    for (const col of columnKeys) page[col] = []
    return page
  }, [columnKeys])

  const visiblePages = pages.length ? pages : [null]

  return (
    <>
      {/* Mesure (invisible, taille réelle) — rattachée à <body> pour rester mesurable
          même quand l’aperçu est masqué (affichage mobile). */}
      {mounted &&
        createPortal(
          <div
            ref={measureRef}
            aria-hidden
            style={{ position: 'absolute', left: -40000, top: 0, visibility: 'hidden', pointerEvents: 'none' }}
          >
            {renderPage(null, 0, { 'data-measure': 'first' })}
            {renderPage(emptyAssignment, 1, { 'data-measure': 'next' })}
          </div>,
          document.body
        )}

      {/* Aperçu à l’échelle */}
      <div className="flex flex-col items-center gap-6">
        {visiblePages.map((assignment, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div
              className="overflow-hidden rounded-sm bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08),0_8px_24px_rgba(15,23,42,0.08)]"
              style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
            >
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: PAGE_WIDTH }}>
                {renderPage(assignment, i)}
              </div>
            </div>
            {visiblePages.length > 1 && (
              <span className="text-xs text-base-content/50">
                Page {i + 1} / {visiblePages.length}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Version taille réelle pour l’impression et l’export PDF */}
      {mounted &&
        createPortal(
          <div className="cv-export-root" aria-hidden>
            {visiblePages.map((assignment, i) => (
              <React.Fragment key={i}>{renderPage(assignment, i)}</React.Fragment>
            ))}
          </div>,
          document.body
        )}
    </>
  )
}
