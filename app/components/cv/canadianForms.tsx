'use client'

import { useTr } from '@/lib/i18n/useTr'
import React, { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, X } from 'lucide-react'
import type {
  CanadianEducation,
  CanadianExperience,
  CanadianInterest,
  CanadianPersonalDetails,
  CanadianReference,
  CanadianSkill,
} from '@/app/types/canadian-cv'
import { Field, inputClass, move, uid } from './forms'
import { educationPeriod, experiencePeriod } from './canadianTemplates'

type Lang = 'fr' | 'en'

const iconButton =
  'rounded p-1.5 text-base-content/45 hover:bg-base-200 hover:text-base-content disabled:opacity-25'

const addButton =
  'flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-base-300 py-2.5 text-sm font-medium text-base-content/70 transition-colors hover:border-primary/40 hover:bg-base-200/60 hover:text-base-content'

/* ------------------------------------------------------------------ */
/* Liste de cartes repliables, réordonnables                            */
/* ------------------------------------------------------------------ */

export function CardList<T extends { id?: string }>({
  items,
  onChange,
  create,
  summary,
  body,
  addLabel,
  emptyLabel,
}: {
  items: T[]
  onChange: (items: T[]) => void
  create: () => T
  summary: (item: T) => { title: string; subtitle: string }
  body: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode
  addLabel: string
  emptyLabel: string
}) {
  const tr = useTr()
  const [openId, setOpenId] = useState<string | null>(null)
  const update = (index: number) => (patch: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))

  return (
    <div className="space-y-2">
      {items.length === 0 && <p className="text-sm text-base-content/50">{emptyLabel}</p>}
      {items.map((item, index) => {
        const id = item.id ?? String(index)
        const open = openId === id
        const { title, subtitle } = summary(item)
        return (
          <div key={id} className="rounded-lg border border-base-300 bg-base-100">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-start"
                aria-expanded={open}
              >
                <ChevronDown className={`h-4 w-4 shrink-0 text-base-content/40 transition-transform ${open ? '' : '-rotate-90'}`} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{title || tr('Sans titre')}</span>
                  <span className="block truncate text-xs text-base-content/50">{subtitle || tr('À compléter')}</span>
                </span>
              </button>
              <div className="flex shrink-0 items-center">
                <button type="button" disabled={index === 0} onClick={() => onChange(move(items, index, index - 1))} className={iconButton} aria-label={tr("Monter")}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={index === items.length - 1} onClick={() => onChange(move(items, index, index + 1))} className={iconButton} aria-label={tr("Descendre")}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label={tr("Supprimer")}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            {open && <div className="border-t border-base-300 px-3 pb-4 pt-3">{body(item, update(index))}</div>}
          </div>
        )
      })}
      <button
        type="button"
        onClick={() => {
          const item = create()
          onChange([...items, item])
          setOpenId(item.id ?? null)
        }}
        className={addButton}
      >
        <Plus className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  )
}

/** Liste de lignes de texte (réalisations). */
export function LinesEditor({
  lines,
  onChange,
  placeholder,
  addLabel,
}: {
  lines: string[]
  onChange: (lines: string[]) => void
  placeholder: string
  addLabel: string
}) {
  const tr = useTr()
  return (
    <div className="space-y-2">
      {lines.map((line, i) => (
        <div key={i} className="flex gap-1.5">
          <input
            className={inputClass}
            value={line}
            placeholder={placeholder}
            onChange={(e) => onChange(lines.map((l, j) => (j === i ? e.target.value : l)))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                const next = [...lines]
                next.splice(i + 1, 0, '')
                onChange(next)
              }
            }}
          />
          <button type="button" disabled={i === 0} onClick={() => onChange(move(lines, i, i - 1))} className={iconButton} aria-label={tr("Monter")}>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onChange(lines.filter((_, j) => j !== i))}
            className="rounded p-1.5 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label={tr("Supprimer")}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...lines, ''])}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/5">
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

export function CanadianPersonalForm({
  value,
  onChange,
}: {
  value: CanadianPersonalDetails
  onChange: (value: CanadianPersonalDetails) => void
}) {
  const tr = useTr()
  const set = (field: keyof CanadianPersonalDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [field]: e.target.value })
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label={tr("Prénom")}>
        <input className={inputClass} value={value.firstName} onChange={set('firstName')} />
      </Field>
      <Field label={tr("Nom")}>
        <input className={inputClass} value={value.lastName} onChange={set('lastName')} />
      </Field>
      <Field label={tr("Titre professionnel")} className="sm:col-span-2">
        <input className={inputClass} value={value.currentPosition} onChange={set('currentPosition')} placeholder={tr("Ex. Analyste financier")} />
      </Field>
      <Field label={tr("Courriel")}>
        <input className={inputClass} type="email" value={value.email} onChange={set('email')} />
      </Field>
      <Field label={tr("Téléphone")}>
        <input className={inputClass} value={value.phone} onChange={set('phone')} placeholder="+1 514 ..." />
      </Field>
      <Field label={tr("Ville, province")}>
        <input className={inputClass} value={value.address} onChange={set('address')} placeholder={tr("Montréal, QC")} />
      </Field>
      <Field label={tr("LinkedIn")}>
        <input className={inputClass} value={value.linkedIn ?? ''} onChange={set('linkedIn')} placeholder={tr("linkedin.com/in/...")} />
      </Field>
      <Field label={tr("Profil")} className="sm:col-span-2" hint={tr("3 à 4 lignes : votre expertise, vos résultats et ce que vous recherchez.")}>
        <textarea className={`${inputClass} min-h-[110px] resize-y leading-relaxed`} value={value.summary} onChange={set('summary')} />
      </Field>
      <p className="text-xs leading-relaxed text-base-content/50 sm:col-span-2">
        {tr('Au Canada, on n’indique ni photo, ni âge, ni état civil, ni nationalité.')}
      </p>
    </div>
  )
}

export function CanadianExperiencesEditor({
  items,
  onChange,
  lang,
}: {
  items: CanadianExperience[]
  onChange: (items: CanadianExperience[]) => void
  lang: Lang
}) {
  const tr = useTr()
  return (
    <CardList<CanadianExperience>
      items={items}
      onChange={onChange}
      addLabel={tr("Ajouter une expérience")}
      emptyLabel={tr("Aucune expérience pour le moment.")}
      create={() => ({ id: uid(), position: '', company: '', address: '', startDate: '', endDate: '', current: false, achievements: [''] })}
      summary={(e) => ({ title: e.position, subtitle: [e.company, experiencePeriod(e, lang)].filter(Boolean).join(' · ') })}
      body={(e, update) => (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={tr("Poste")}>
            <input className={inputClass} value={e.position} onChange={(ev) => update({ position: ev.target.value })} />
          </Field>
          <Field label={tr("Employeur")}>
            <input className={inputClass} value={e.company} onChange={(ev) => update({ company: ev.target.value })} />
          </Field>
          <Field label={tr("Lieu")} className="sm:col-span-2">
            <input className={inputClass} value={e.address} onChange={(ev) => update({ address: ev.target.value })} placeholder={tr("Ville, province ou pays")} />
          </Field>
          <Field label={tr("Début")}>
            <input type="month" className={inputClass} value={e.startDate} onChange={(ev) => update({ startDate: ev.target.value })} />
          </Field>
          <Field label={tr("Fin")}>
            <input type="month" className={inputClass} value={e.current ? '' : e.endDate} disabled={e.current}
              onChange={(ev) => update({ endDate: ev.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-base-content/70 sm:col-span-2">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={e.current}
              onChange={(ev) => update({ current: ev.target.checked })} />
            {tr('Poste actuel')}
          </label>
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-base-content/70">{tr('Réalisations')}</span>
            <LinesEditor
              lines={e.achievements}
              onChange={(achievements) => update({ achievements })}
              placeholder={tr("Verbe d’action + résultat mesurable")}
              addLabel={tr("Ajouter une réalisation")}
            />
          </div>
        </div>
      )}
    />
  )
}

export function CanadianEducationEditor({
  items,
  onChange,
}: {
  items: CanadianEducation[]
  onChange: (items: CanadianEducation[]) => void
}) {
  const tr = useTr()
  return (
    <CardList<CanadianEducation>
      items={items}
      onChange={onChange}
      addLabel={tr("Ajouter une formation")}
      emptyLabel={tr("Aucune formation pour le moment.")}
      create={() => ({ id: uid(), diploma: '', institution: '', address: '', startYear: '', endYear: '', equivalence: '' })}
      summary={(e) => ({ title: e.diploma, subtitle: [e.institution, educationPeriod(e)].filter(Boolean).join(' · ') })}
      body={(e, update) => (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={tr("Diplôme")} className="sm:col-span-2">
            <input className={inputClass} value={e.diploma} onChange={(ev) => update({ diploma: ev.target.value })} />
          </Field>
          <Field label={tr("Établissement")}>
            <input className={inputClass} value={e.institution} onChange={(ev) => update({ institution: ev.target.value })} />
          </Field>
          <Field label={tr("Lieu")}>
            <input className={inputClass} value={e.address} onChange={(ev) => update({ address: ev.target.value })} />
          </Field>
          <Field label={tr("Année de début")}>
            <input inputMode="numeric" className={inputClass} value={e.startYear} placeholder="2018"
              onChange={(ev) => update({ startYear: ev.target.value })} />
          </Field>
          <Field label={tr("Année de fin")}>
            <input inputMode="numeric" className={inputClass} value={e.endYear} placeholder="2021"
              onChange={(ev) => update({ endYear: ev.target.value })} />
          </Field>
          <Field label={tr("Équivalence (diplôme étranger)")} className="sm:col-span-2" hint={tr("Ex. Évaluation comparative du MIFI, équivalent à un baccalauréat québécois.")}>
            <input className={inputClass} value={e.equivalence ?? ''} onChange={(ev) => update({ equivalence: ev.target.value })} />
          </Field>
        </div>
      )}
    />
  )
}

const skillCategories = {
  fr: ['Compétences techniques', 'Compétences interpersonnelles', 'Langues', 'Logiciels', 'Certifications'],
  en: ['Technical Skills', 'Soft Skills', 'Languages', 'Software', 'Certifications'],
}

export function Chips({ values, onChange, placeholder }: { values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const tr = useTr()
  const [draft, setDraft] = useState('')
  const list = values.filter((v) => v.trim())
  const add = () => {
    const next = draft.split(',').map((s) => s.trim()).filter(Boolean)
    if (!next.length) return
    onChange([...list, ...next])
    setDraft('')
  }
  return (
    <div>
      <div className="flex gap-2">
        <input className={inputClass} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }} />
        <button type="button" onClick={add} className="shrink-0 rounded-md border border-base-300 px-3 text-sm hover:bg-base-200">
          {tr('Ajouter')}
        </button>
      </div>
      {list.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {list.map((v, i) => (
            <span key={i} className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/60 py-1 ps-3 pe-1 text-sm">
              {v}
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))}
                className="rounded-full p-0.5 text-base-content/40 hover:bg-base-300 hover:text-base-content" aria-label={`${tr('Retirer')} ${v}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function SkillCategoriesEditor({
  items,
  onChange,
  lang,
}: {
  items: CanadianSkill[]
  onChange: (items: CanadianSkill[]) => void
  lang: Lang
}) {
  const tr = useTr()
  return (
    <CardList<CanadianSkill>
      items={items}
      onChange={onChange}
      addLabel={tr("Ajouter une catégorie")}
      emptyLabel={tr("Aucune compétence pour le moment.")}
      create={() => ({ id: uid(), category: '', skills: [] })}
      summary={(s) => ({ title: s.category, subtitle: s.skills.filter((x) => x.trim()).join(', ') })}
      body={(s, update) => (
        <div className="space-y-3">
          <Field label={tr("Catégorie")}>
            <input className={inputClass} list={`skill-categories-${lang}`} value={s.category}
              onChange={(ev) => update({ category: ev.target.value })} placeholder={tr("Choisir ou saisir")} />
            <datalist id={`skill-categories-${lang}`}>
              {skillCategories[lang].map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-base-content/70">{tr('Éléments')}</span>
            <Chips values={s.skills} onChange={(skills) => update({ skills })} placeholder={tr("Ex. Excel, Power BI")} />
          </div>
        </div>
      )}
    />
  )
}

export function InterestsEditor({
  items,
  onChange,
}: {
  items: CanadianInterest[]
  onChange: (items: CanadianInterest[]) => void
}) {
  const tr = useTr()
  const update = (i: number, patch: Partial<CanadianInterest>) =>
    onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={it.id ?? i} className="flex gap-2">
          <input className={`${inputClass} w-2/5`} value={it.name} placeholder={tr("Intérêt")}
            onChange={(e) => update(i, { name: e.target.value })} />
          <input className={inputClass} value={it.description ?? ''} placeholder={tr("Précision (facultatif)")}
            onChange={(e) => update(i, { description: e.target.value })} />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="shrink-0 rounded-md px-2 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label={tr("Supprimer")}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { id: uid(), name: '', description: '' }])} className={addButton}>
        <Plus className="h-4 w-4" />
        {tr('Ajouter un intérêt')}
      </button>
    </div>
  )
}

export function ReferencesForm({
  value,
  onChange,
  lang,
}: {
  value: CanadianReference
  onChange: (value: CanadianReference) => void
  lang: Lang
}) {
  const tr = useTr()
  const fallback = lang === 'fr' ? 'Références disponibles sur demande' : 'References available upon request'
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm text-base-content/70">
        <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={value.available}
          onChange={(e) => onChange({ ...value, available: e.target.checked, text: value.text || fallback })} />
        {tr('Afficher une section Références')}
      </label>
      {value.available && (
        <input className={inputClass} value={value.text ?? ''} placeholder={fallback}
          onChange={(e) => onChange({ ...value, text: e.target.value })} />
      )}
    </div>
  )
}
