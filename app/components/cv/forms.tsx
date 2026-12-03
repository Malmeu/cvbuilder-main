/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import type { Education, Experience, Hobby, Language, PersonalDetails, Skill } from '@/type'
import { PRESENT, formatPeriod, languageLevels } from './parts'

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const inputClass =
  'w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content placeholder:text-base-content/35 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-base-200 disabled:text-base-content/40'

export function Field({
  label,
  hint,
  className = '',
  children,
}: {
  label: string
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-base-content/70">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-base-content/45">{hint}</span>}
    </label>
  )
}

/* ------------------------------------------------------------------ */
/* Informations personnelles                                           */
/* ------------------------------------------------------------------ */

/** Réduit la photo (côté max 480 px) et la convertit en data URL pour pouvoir la sauvegarder. */
export async function fileToResizedDataUrl(file: File, max = 480): Promise<string> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = source
  })
  const ratio = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * ratio)
  canvas.height = Math.round(img.height * ratio)
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.86)
}

const shapes: { value: NonNullable<PersonalDetails['frameShape']>; label: string }[] = [
  { value: 'circle', label: 'Rond' },
  { value: 'rounded', label: 'Arrondi' },
  { value: 'square', label: 'Carré' },
]

export function PersonalForm({
  value,
  onChange,
  photoUsed,
}: {
  value: PersonalDetails
  onChange: (value: PersonalDetails) => void
  photoUsed: boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (field: keyof PersonalDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [field]: e.target.value })

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const photoUrl = await fileToResizedDataUrl(file)
    onChange({ ...value, photoUrl })
  }

  const shape = value.frameShape === 'oval' ? 'circle' : value.frameShape ?? 'circle'

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-base-300 bg-base-200">
          {value.photoUrl ? (
            <img src={value.photoUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="absolute inset-0 m-auto h-5 w-5 text-base-content/30" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-md border border-base-300 px-3 py-1.5 text-xs font-medium hover:bg-base-200"
            >
              {value.photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
            </button>
            {value.photoUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...value, photoUrl: '' })}
                className="rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-error"
              >
                Retirer
              </button>
            )}
          </div>
          {value.photoUrl && (
            <div className="mt-2 inline-flex rounded-md border border-base-300 p-0.5">
              {shapes.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => onChange({ ...value, frameShape: s.value })}
                  className={`rounded px-2.5 py-1 text-xs ${
                    shape === s.value ? 'bg-primary text-primary-content' : 'text-base-content/60 hover:text-base-content'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          {!photoUsed && (
            <p className="mt-1.5 text-xs text-base-content/45">Le modèle choisi n’affiche pas de photo.</p>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Nom complet">
          <input className={inputClass} value={value.fullName} onChange={set('fullName')} placeholder="Prénom Nom" />
        </Field>
        <Field label="Poste recherché">
          <input className={inputClass} value={value.postSeeking ?? ''} onChange={set('postSeeking')} placeholder="Ex. Chargé de communication" />
        </Field>
        <Field label="Email">
          <input className={inputClass} type="email" value={value.email} onChange={set('email')} placeholder="vous@exemple.com" />
        </Field>
        <Field label="Téléphone">
          <input className={inputClass} value={value.phone} onChange={set('phone')} placeholder="+213 ..." />
        </Field>
        <Field label="Adresse" className="sm:col-span-2">
          <input className={inputClass} value={value.address} onChange={set('address')} placeholder="Ville, pays" />
        </Field>
        <Field
          label="Profil"
          className="sm:col-span-2"
          hint="Commencez une ligne par « - » pour créer une liste à puces."
        >
          <textarea
            className={`${inputClass} min-h-[120px] resize-y leading-relaxed`}
            value={value.description ?? ''}
            onChange={set('description')}
            placeholder="Quelques lignes sur votre parcours, vos points forts et votre objectif."
          />
        </Field>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Listes d’expériences / formations                                   */
/* ------------------------------------------------------------------ */

type Entry = Experience | Education

type EntryConfig<T extends Entry> = {
  titleKey: keyof T
  orgKey: keyof T
  titleLabel: string
  orgLabel: string
  titlePlaceholder: string
  orgPlaceholder: string
  currentLabel: string
  addLabel: string
  emptyLabel: string
  create: () => T
}

export function move<T>(list: T[], from: number, to: number) {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function EntriesEditor<T extends Entry>({
  items,
  onChange,
  config,
}: {
  items: T[]
  onChange: (items: T[]) => void
  config: EntryConfig<T>
}) {
  const [openId, setOpenId] = useState<string | null>(null)

  const update = (index: number, patch: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))

  const add = () => {
    const item = config.create()
    onChange([...items, item])
    setOpenId(item.id ?? null)
  }

  return (
    <div className="space-y-2">
      {items.length === 0 && <p className="text-sm text-base-content/50">{config.emptyLabel}</p>}

      {items.map((item, index) => {
        const id = item.id ?? String(index)
        const open = openId === id
        const title = String(item[config.titleKey] ?? '').trim()
        const org = String(item[config.orgKey] ?? '').trim()
        const isCurrent = item.endDate === PRESENT
        return (
          <div key={id} className="rounded-lg border border-base-300 bg-base-100">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                aria-expanded={open}
              >
                <ChevronDown className={`h-4 w-4 shrink-0 text-base-content/40 transition-transform ${open ? '' : '-rotate-90'}`} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{title || 'Sans titre'}</span>
                  <span className="block truncate text-xs text-base-content/50">
                    {[org, formatPeriod(item.startDate, item.endDate)].filter(Boolean).join(' · ') || 'À compléter'}
                  </span>
                </span>
              </button>
              <div className="flex shrink-0 items-center">
                <button type="button" disabled={index === 0} onClick={() => onChange(move(items, index, index - 1))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-base-200 hover:text-base-content disabled:opacity-25" aria-label="Monter">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={index === items.length - 1} onClick={() => onChange(move(items, index, index + 1))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-base-200 hover:text-base-content disabled:opacity-25" aria-label="Descendre">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label="Supprimer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {open && (
              <div className="grid grid-cols-1 gap-3 border-t border-base-300 px-3 pb-4 pt-3 sm:grid-cols-2">
                <Field label={config.titleLabel}>
                  <input className={inputClass} value={String(item[config.titleKey] ?? '')}
                    placeholder={config.titlePlaceholder}
                    onChange={(e) => update(index, { [config.titleKey]: e.target.value } as Partial<T>)} />
                </Field>
                <Field label={config.orgLabel}>
                  <input className={inputClass} value={String(item[config.orgKey] ?? '')}
                    placeholder={config.orgPlaceholder}
                    onChange={(e) => update(index, { [config.orgKey]: e.target.value } as Partial<T>)} />
                </Field>
                <Field label="Début">
                  <input type="date" className={inputClass} value={item.startDate}
                    onChange={(e) => update(index, { startDate: e.target.value } as Partial<T>)} />
                </Field>
                <Field label="Fin">
                  <input type="date" className={inputClass} disabled={isCurrent} value={isCurrent ? '' : item.endDate}
                    onChange={(e) => update(index, { endDate: e.target.value } as Partial<T>)} />
                </Field>
                <label className="flex items-center gap-2 text-sm text-base-content/70 sm:col-span-2">
                  <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={isCurrent}
                    onChange={(e) => update(index, { endDate: e.target.checked ? PRESENT : '' } as Partial<T>)} />
                  {config.currentLabel}
                </label>
                <Field label="Description" className="sm:col-span-2" hint="Une ligne commençant par « - » devient une puce.">
                  <textarea className={`${inputClass} min-h-[100px] resize-y leading-relaxed`} value={item.description}
                    placeholder={'- Une réalisation chiffrée\n- Une responsabilité clé'}
                    onChange={(e) => update(index, { description: e.target.value } as Partial<T>)} />
                </Field>
              </div>
            )}
          </div>
        )
      })}

      <button type="button" onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-base-300 py-2.5 text-sm font-medium text-base-content/70 transition-colors hover:border-primary/40 hover:bg-base-200/60 hover:text-base-content">
        <Plus className="h-4 w-4" />
        {config.addLabel}
      </button>
    </div>
  )
}

export function ExperiencesEditor(props: { items: Experience[]; onChange: (items: Experience[]) => void }) {
  return (
    <EntriesEditor<Experience>
      {...props}
      config={{
        titleKey: 'jobTitle',
        orgKey: 'companyName',
        titleLabel: 'Poste',
        orgLabel: 'Entreprise',
        titlePlaceholder: 'Ex. Chef de projet',
        orgPlaceholder: 'Ex. Innovatech',
        currentLabel: 'J’occupe actuellement ce poste',
        addLabel: 'Ajouter une expérience',
        emptyLabel: 'Aucune expérience pour le moment.',
        create: () => ({ id: uid(), jobTitle: '', companyName: '', startDate: '', endDate: '', description: '' }),
      }}
    />
  )
}

export function EducationsEditor(props: { items: Education[]; onChange: (items: Education[]) => void }) {
  return (
    <EntriesEditor<Education>
      {...props}
      config={{
        titleKey: 'degree',
        orgKey: 'school',
        titleLabel: 'Diplôme',
        orgLabel: 'Établissement',
        titlePlaceholder: 'Ex. Master en informatique',
        orgPlaceholder: 'Ex. Université d’Alger',
        currentLabel: 'Formation en cours',
        addLabel: 'Ajouter une formation',
        emptyLabel: 'Aucune formation pour le moment.',
        create: () => ({ id: uid(), degree: '', school: '', startDate: '', endDate: '', description: '' }),
      }}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Étiquettes : compétences, centres d’intérêt                         */
/* ------------------------------------------------------------------ */

export function TagsEditor<T extends Skill | Hobby>({
  items,
  onChange,
  create,
  placeholder,
}: {
  items: T[]
  onChange: (items: T[]) => void
  create: (name: string) => T
  placeholder: string
}) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const names = draft.split(',').map((s) => s.trim()).filter(Boolean)
    if (!names.length) return
    onChange([...items, ...names.map(create)])
    setDraft('')
  }
  return (
    <div>
      <div className="flex gap-2">
        <input
          className={inputClass}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
        />
        <button type="button" onClick={add}
          className="shrink-0 rounded-md bg-primary px-3 text-sm font-medium text-primary-content hover:bg-brand-800">
          Ajouter
        </button>
      </div>
      <p className="mt-1.5 text-xs text-base-content/45">Entrée pour valider, virgules pour en ajouter plusieurs.</p>
      {items.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <span key={item.id ?? i} className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/60 py-1 pl-3 pr-1 text-sm">
              {item.name}
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))}
                className="rounded-full p-0.5 text-base-content/40 hover:bg-base-300 hover:text-base-content" aria-label={`Retirer ${item.name}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Langues                                                             */
/* ------------------------------------------------------------------ */

export function LanguagesEditor({ items, onChange }: { items: Language[]; onChange: (items: Language[]) => void }) {
  const update = (index: number, patch: Partial<Language>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  const legacy = (value: string) => value && !languageLevels.includes(value)

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={item.id ?? index} className="flex gap-2">
          <input className={inputClass} value={item.language} placeholder="Langue"
            onChange={(e) => update(index, { language: e.target.value })} />
          <select className={`${inputClass} w-44 shrink-0`} value={item.proficiency}
            onChange={(e) => update(index, { proficiency: e.target.value })}>
            <option value="">Niveau</option>
            {legacy(item.proficiency) && <option value={item.proficiency}>{item.proficiency}</option>}
            {languageLevels.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}
            className="shrink-0 rounded-md px-2 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label="Supprimer">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { id: uid(), language: '', proficiency: '' }])}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-base-300 py-2.5 text-sm font-medium text-base-content/70 hover:border-primary/40 hover:bg-base-200/60 hover:text-base-content">
        <Plus className="h-4 w-4" />
        Ajouter une langue
      </button>
    </div>
  )
}
