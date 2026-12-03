'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Check, ChevronDown, Download, Eye, Loader2, Minus, PenLine, Plus, Printer, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cvFonts, type FontId } from './fonts'
import { accentPalette } from './theme'
import TemplateThumbnail, { type ThumbnailId } from './TemplateThumbnail'
import { exportCvToPdf } from './exportPdf'
import { PAGE_WIDTH } from './types'

/* ------------------------------------------------------------------ */
/* Persistance : brouillon local + enregistrement dans le compte        */
/* ------------------------------------------------------------------ */

type PersistenceOptions<T> = {
  draftKey: string
  /** Type enregistré dans la table user_cvs (« classic », « canadian »). */
  cvType: string
  builderPath: string
  initial: () => T
  fromSaved: (data: any) => T
  toSaved: (doc: T) => unknown
  title: (doc: T) => string
}

export function useCvPersistence<T>(options: PersistenceOptions<T>) {
  const { draftKey, cvType, builderPath, initial, fromSaved, toSaved, title } = options
  const supabase = createClientComponentClient()
  const router = useRouter()
  const { toast } = useToast()

  const [doc, setDoc] = useState<T>(initial)
  const [hydrated, setHydrated] = useState(false)
  const [draftSaved, setDraftSaved] = useState(false)
  const [cvId, setCvId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Chargement : CV du compte (?id=) sinon brouillon local, sinon valeur initiale.
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const id = new URLSearchParams(window.location.search).get('id')
      if (id) {
        const { data: { session } } = await supabase.auth.getSession()
        if (cancelled) return
        if (session) {
          const { data, error } = await supabase.from('user_cvs').select('*').eq('id', id).single()
          if (cancelled) return
          if (!error && data) {
            setDoc(fromSaved(data.data))
            setCvId(id)
            setHydrated(true)
            return
          }
          toast({ title: 'Erreur', description: 'Impossible de charger ce CV.', variant: 'destructive' })
        }
      }
      try {
        const raw = localStorage.getItem(draftKey)
        if (raw) setDoc(fromSaved(JSON.parse(raw)))
      } catch {
        // brouillon illisible : on garde la valeur initiale
      }
      setHydrated(true)
    }
    load()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Brouillon enregistré automatiquement dans le navigateur.
  useEffect(() => {
    if (!hydrated) return
    setDraftSaved(false)
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(toSaved(doc)))
        setDraftSaved(true)
      } catch {
        // stockage plein (photo trop lourde) : on ignore
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [doc, hydrated, draftKey, toSaved])

  const save = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour enregistrer ce CV dans votre compte. Votre brouillon est conservé.',
      })
      router.push('/auth/signin')
      return
    }
    setSaving(true)
    try {
      const payload = { title: title(doc), data: toSaved(doc) }
      if (cvId) {
        const { error } = await supabase.from('user_cvs').update(payload).eq('id', cvId).eq('user_id', session.user.id)
        if (error) throw error
      } else {
        const { data: existing } = await supabase.from('user_cvs').select('id').eq('user_id', session.user.id)
        const { data, error } = await supabase
          .from('user_cvs')
          .insert([{ ...payload, user_id: session.user.id, type: cvType, is_primary: !existing?.length }])
          .select('id')
          .single()
        if (error) throw error
        setCvId(String(data.id))
        router.replace(`${builderPath}?id=${data.id}`)
      }
      toast({ title: 'CV enregistré', description: 'Retrouvez-le dans votre tableau de bord.' })
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde :', error)
      toast({ title: 'Erreur', description: error.message || 'Impossible d’enregistrer le CV.', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return { doc, setDoc, hydrated, draftSaved, saving, save }
}

/* ------------------------------------------------------------------ */
/* Éléments de panneau                                                  */
/* ------------------------------------------------------------------ */

export function Section({
  title,
  count,
  defaultOpen = false,
  children,
}: {
  title: string
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="border-b border-base-300/70">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-6 py-4 text-left"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          {title}
          {count !== undefined && count > 0 && (
            <span className="rounded-full bg-base-200 px-2 py-0.5 text-xs font-medium text-base-content/60">{count}</span>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 text-base-content/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-6 pb-6">{children}</div>}
    </section>
  )
}

export function DesignPanel<Id extends string>({
  templates,
  template,
  onTemplate,
  accent,
  onAccent,
  font,
  onFont,
  children,
}: {
  templates: { id: Id; name: string; description: string; thumbnail: ThumbnailId }[]
  template: Id
  onTemplate: (id: Id) => void
  accent: string
  onAccent: (value: string) => void
  font: FontId
  onFont: (value: FontId) => void
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-8 px-6 py-6 pb-10">
      {children}
      <div>
        <h3 className="mb-3 text-sm font-semibold">Modèle</h3>
        <div className="grid grid-cols-2 gap-3">
          {templates.map((t) => {
            const active = template === t.id
            return (
              <button
                key={t.id}
                onClick={() => onTemplate(t.id)}
                className={`overflow-hidden rounded-lg border text-left transition-all ${
                  active ? 'border-primary ring-2 ring-primary/20' : 'border-base-300 hover:border-base-content/30'
                }`}
              >
                <div className="border-b border-base-300/70 bg-base-200/60 p-3">
                  <div className="overflow-hidden rounded-sm shadow-sm">
                    <TemplateThumbnail id={t.thumbnail} accent={accent} />
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between text-sm font-medium">
                    {t.name}
                    {active && <Check className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-base-content/55">{t.description}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">Couleur</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          {accentPalette.map((c) => (
            <button
              key={c.value}
              onClick={() => onAccent(c.value)}
              title={c.name}
              aria-label={c.name}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-base-100 transition ${
                accent === c.value ? 'ring-2 ring-base-content/70' : 'hover:scale-105'
              }`}
              style={{ background: c.value }}
            />
          ))}
          <label
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-base-content/30 text-base-content/50 hover:text-base-content"
            title="Couleur personnalisée"
          >
            <Plus className="h-4 w-4" />
            <input
              type="color"
              value={accent}
              onChange={(e) => onAccent(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">Police</h3>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(cvFonts) as FontId[]).map((id) => {
            const f = cvFonts[id]
            const active = font === id
            return (
              <button
                key={id}
                onClick={() => onFont(id)}
                className={`rounded-lg border px-3 py-3 text-left transition-colors ${
                  active ? 'border-primary ring-2 ring-primary/20' : 'border-base-300 hover:border-base-content/30'
                }`}
              >
                <div className={`text-xl ${f.className}`}>Aa</div>
                <div className="mt-1 text-xs font-medium">{f.label}</div>
                <div className="text-xs text-base-content/50">{f.hint}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Cadre de la page : barre d’outils, panneau d’édition, aperçu         */
/* ------------------------------------------------------------------ */

export function BuilderShell({
  title,
  fileName,
  draftSaved,
  hydrated,
  saving,
  onSave,
  toolbarExtra,
  contentPanel,
  designPanel,
  renderPreview,
}: {
  title: string
  fileName: string
  draftSaved: boolean
  hydrated: boolean
  saving: boolean
  onSave: () => void
  toolbarExtra?: React.ReactNode
  contentPanel: React.ReactNode
  designPanel: React.ReactNode
  renderPreview: (scale: number, onPageCountChange: (count: number) => void) => React.ReactNode
}) {
  const { toast } = useToast()
  const [tab, setTab] = useState<'content' | 'design'>('content')
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit')
  const [zoom, setZoom] = useState<number | null>(null)
  const [fitScale, setFitScale] = useState(0.6)
  const [pageCount, setPageCount] = useState(1)
  const [exporting, setExporting] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  // Échelle « ajustée » à la largeur de la zone d’aperçu.
  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      const width = el.clientWidth - 64
      if (width > 0) setFitScale(Math.min(1, Math.max(0.3, width / PAGE_WIDTH)))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scale = zoom ?? fitScale
  const changeZoom = (delta: number) =>
    setZoom(Math.min(1.5, Math.max(0.3, Math.round((scale + delta) * 10) / 10)))

  const handleDownload = async () => {
    setExporting(true)
    try {
      await exportCvToPdf(fileName)
    } catch (error) {
      console.error('Erreur lors de la génération du PDF :', error)
      toast({ title: 'Erreur', description: 'Le PDF n’a pas pu être généré.', variant: 'destructive' })
    } finally {
      setExporting(false)
    }
  }

  const toggle = (active: boolean) =>
    `flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${active ? 'bg-base-200' : 'text-base-content/60'}`

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-base-200/60">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-base-300/70 bg-base-100 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="inline-flex rounded-md border border-base-300 p-0.5 lg:hidden">
            <button onClick={() => setMobileView('edit')} className={toggle(mobileView === 'edit')}>
              <PenLine className="h-3.5 w-3.5" /> Éditer
            </button>
            <button onClick={() => setMobileView('preview')} className={toggle(mobileView === 'preview')}>
              <Eye className="h-3.5 w-3.5" /> Aperçu
            </button>
          </div>
          <div className="hidden min-w-0 lg:block">
            <div className="truncate text-sm font-semibold">{title}</div>
            <div className="flex items-center gap-1 text-xs text-base-content/50">
              {draftSaved && <Check className="h-3 w-3" />}
              {draftSaved ? 'Brouillon enregistré sur cet appareil' : 'Enregistrement…'}
              <span className="mx-1">·</span>
              {pageCount} page{pageCount > 1 ? 's' : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toolbarExtra}
          <div className="hidden items-center rounded-md border border-base-300 xl:flex">
            <button onClick={() => changeZoom(-0.1)} className="p-2 text-base-content/60 hover:text-base-content" aria-label="Réduire">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setZoom(null)}
              className="min-w-[3.5rem] text-xs tabular-nums text-base-content/70 hover:text-base-content"
              title="Ajuster à la largeur"
            >
              {Math.round(scale * 100)} %
            </button>
            <button onClick={() => changeZoom(0.1)} className="p-2 text-base-content/60 hover:text-base-content" aria-label="Agrandir">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            onClick={() => window.print()}
            className="hidden items-center gap-2 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content/80 hover:bg-base-200 md:inline-flex"
            title="Imprimer ou enregistrer en PDF texte (lisible par les ATS)"
          >
            <Printer className="h-4 w-4" />
            Imprimer
          </button>
          <button
            onClick={handleDownload}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content/80 hover:bg-base-200 disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span className="hidden sm:inline">PDF</span>
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-content hover:bg-brand-800 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="hidden sm:inline">Enregistrer</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside
          className={`w-full shrink-0 overflow-y-auto border-r border-base-300/70 bg-base-100 lg:block lg:w-[440px] xl:w-[480px] ${
            mobileView === 'preview' ? 'hidden' : ''
          }`}
        >
          <div className="sticky top-0 z-10 flex gap-6 border-b border-base-300/70 bg-base-100 px-6">
            {(['content', 'design'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`-mb-px border-b-2 py-3 text-sm font-medium transition-colors ${
                  tab === t ? 'border-primary text-base-content' : 'border-transparent text-base-content/50 hover:text-base-content'
                }`}
              >
                {t === 'content' ? 'Contenu' : 'Mise en page'}
              </button>
            ))}
          </div>
          {tab === 'content' ? contentPanel : designPanel}
        </aside>

        <section
          ref={previewRef}
          className={`min-w-0 flex-1 overflow-auto lg:block ${mobileView === 'edit' ? 'hidden' : ''}`}
        >
          <div className="px-8 py-8">
            {hydrated ? (
              renderPreview(scale, setPageCount)
            ) : (
              <div className="flex h-64 items-center justify-center text-base-content/40">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
