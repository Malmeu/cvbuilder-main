/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import type { Education, Experience, Hobby, Language, PersonalDetails, Skill } from '@/type'
import { PRESENT, formatPeriod, languageLevels } from './parts'
import { useT } from '@/lib/i18n/LanguageProvider'

const formsText = {
  fr: {
    shapes: { circle: 'Rond', rounded: 'Arrondi', square: 'Carré' },
    changePhoto: 'Changer la photo', addPhoto: 'Ajouter une photo', remove: 'Retirer',
    noPhoto: 'Le modèle choisi n’affiche pas de photo.',
    fullName: 'Nom complet', fullNamePh: 'Prénom Nom', post: 'Poste recherché', postPh: 'Ex. Chargé de communication',
    email: 'Email', emailPh: 'vous@exemple.com', phone: 'Téléphone', address: 'Adresse', addressPh: 'Ville, pays',
    profile: 'Profil', profileHint: 'Commencez une ligne par « - » pour créer une liste à puces.',
    profilePh: 'Quelques lignes sur votre parcours, vos points forts et votre objectif.',
    untitled: 'Sans titre', toComplete: 'À compléter', up: 'Monter', down: 'Descendre', del: 'Supprimer',
    start: 'Début', end: 'Fin', description: 'Description', descHint: 'Une ligne commençant par « - » devient une puce.',
    descPh: '- Une réalisation chiffrée\n- Une responsabilité clé',
    exp: { title: 'Poste', org: 'Entreprise', titlePh: 'Ex. Chef de projet', orgPh: 'Ex. Innovatech', current: 'J’occupe actuellement ce poste', add: 'Ajouter une expérience', empty: 'Aucune expérience pour le moment.' },
    edu: { title: 'Diplôme', org: 'Établissement', titlePh: 'Ex. Master en informatique', orgPh: 'Ex. Université d’Alger', current: 'Formation en cours', add: 'Ajouter une formation', empty: 'Aucune formation pour le moment.' },
    add: 'Ajouter', tagsHint: 'Entrée pour valider, virgules pour en ajouter plusieurs.', removeItem: 'Retirer',
    language: 'Langue', level: 'Niveau', addLanguage: 'Ajouter une langue',
  },
  en: {
    shapes: { circle: 'Round', rounded: 'Rounded', square: 'Square' },
    changePhoto: 'Change photo', addPhoto: 'Add a photo', remove: 'Remove',
    noPhoto: 'The selected template does not show a photo.',
    fullName: 'Full name', fullNamePh: 'First Last', post: 'Target position', postPh: 'e.g. Communications officer',
    email: 'Email', emailPh: 'you@example.com', phone: 'Phone', address: 'Address', addressPh: 'City, country',
    profile: 'Profile', profileHint: 'Start a line with “-” to create a bullet list.',
    profilePh: 'A few lines about your background, strengths and goal.',
    untitled: 'Untitled', toComplete: 'To be completed', up: 'Move up', down: 'Move down', del: 'Delete',
    start: 'Start', end: 'End', description: 'Description', descHint: 'A line starting with “-” becomes a bullet.',
    descPh: '- A measurable achievement\n- A key responsibility',
    exp: { title: 'Position', org: 'Company', titlePh: 'e.g. Project manager', orgPh: 'e.g. Innovatech', current: 'I currently hold this position', add: 'Add an experience', empty: 'No experience yet.' },
    edu: { title: 'Degree', org: 'School', titlePh: 'e.g. Master’s in computer science', orgPh: 'e.g. University of Algiers', current: 'Currently studying', add: 'Add an education', empty: 'No education yet.' },
    add: 'Add', tagsHint: 'Press Enter to confirm, use commas to add several.', removeItem: 'Remove',
    language: 'Language', level: 'Level', addLanguage: 'Add a language',
  },
  ar: {
    shapes: { circle: 'دائري', rounded: 'مستدير الحواف', square: 'مربع' },
    changePhoto: 'تغيير الصورة', addPhoto: 'إضافة صورة', remove: 'إزالة',
    noPhoto: 'النموذج المختار لا يعرض صورة.',
    fullName: 'الاسم الكامل', fullNamePh: 'الاسم واللقب', post: 'المنصب المطلوب', postPh: 'مثال: مكلف بالاتصال',
    email: 'البريد الإلكتروني', emailPh: 'you@example.com', phone: 'الهاتف', address: 'العنوان', addressPh: 'المدينة، البلد',
    profile: 'الملف الشخصي', profileHint: 'ابدأ السطر بـ « - » لإنشاء قائمة نقطية.',
    profilePh: 'بضعة أسطر عن مسارك ونقاط قوتك وهدفك.',
    untitled: 'بدون عنوان', toComplete: 'للإكمال', up: 'تحريك للأعلى', down: 'تحريك للأسفل', del: 'حذف',
    start: 'البداية', end: 'النهاية', description: 'الوصف', descHint: 'السطر الذي يبدأ بـ « - » يصبح نقطة.',
    descPh: '- إنجاز بالأرقام\n- مسؤولية أساسية',
    exp: { title: 'المنصب', org: 'الشركة', titlePh: 'مثال: مدير مشروع', orgPh: 'مثال: Innovatech', current: 'أشغل هذا المنصب حاليًا', add: 'إضافة خبرة', empty: 'لا توجد خبرة بعد.' },
    edu: { title: 'الشهادة', org: 'المؤسسة', titlePh: 'مثال: ماستر في الإعلام الآلي', orgPh: 'مثال: جامعة الجزائر', current: 'تكوين جارٍ', add: 'إضافة تكوين', empty: 'لا يوجد تكوين بعد.' },
    add: 'إضافة', tagsHint: 'اضغط Entrée للتأكيد، واستعمل الفواصل لإضافة عدة عناصر.', removeItem: 'إزالة',
    language: 'اللغة', level: 'المستوى', addLanguage: 'إضافة لغة',
  },
}

export function useFormsText() {
  return useT(formsText)
}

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

const shapes: NonNullable<PersonalDetails['frameShape']>[] = ['circle', 'rounded', 'square']

export function PersonalForm({
  value,
  onChange,
  photoUsed,
}: {
  value: PersonalDetails
  onChange: (value: PersonalDetails) => void
  photoUsed: boolean
}) {
  const L = useFormsText()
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
              {value.photoUrl ? L.changePhoto : L.addPhoto}
            </button>
            {value.photoUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...value, photoUrl: '' })}
                className="rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-error"
              >
                {L.remove}
              </button>
            )}
          </div>
          {value.photoUrl && (
            <div className="mt-2 inline-flex rounded-md border border-base-300 p-0.5">
              {shapes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ ...value, frameShape: s })}
                  className={`rounded px-2.5 py-1 text-xs ${
                    shape === s ? 'bg-primary text-primary-content' : 'text-base-content/60 hover:text-base-content'
                  }`}
                >
                  {L.shapes[s as keyof typeof L.shapes]}
                </button>
              ))}
            </div>
          )}
          {!photoUsed && (
            <p className="mt-1.5 text-xs text-base-content/45">{L.noPhoto}</p>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label={L.fullName}>
          <input className={inputClass} value={value.fullName} onChange={set('fullName')} placeholder={L.fullNamePh} />
        </Field>
        <Field label={L.post}>
          <input className={inputClass} value={value.postSeeking ?? ''} onChange={set('postSeeking')} placeholder={L.postPh} />
        </Field>
        <Field label={L.email}>
          <input className={inputClass} type="email" value={value.email} onChange={set('email')} placeholder={L.emailPh} />
        </Field>
        <Field label={L.phone}>
          <input className={inputClass} value={value.phone} onChange={set('phone')} placeholder="+213 ..." />
        </Field>
        <Field label={L.address} className="sm:col-span-2">
          <input className={inputClass} value={value.address} onChange={set('address')} placeholder={L.addressPh} />
        </Field>
        <Field
          label={L.profile}
          className="sm:col-span-2"
          hint={L.profileHint}
        >
          <textarea
            className={`${inputClass} min-h-[120px] resize-y leading-relaxed`}
            value={value.description ?? ''}
            onChange={set('description')}
            placeholder={L.profilePh}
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
  const L = useFormsText()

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
                className="flex min-w-0 flex-1 items-center gap-2 text-start"
                aria-expanded={open}
              >
                <ChevronDown className={`h-4 w-4 shrink-0 text-base-content/40 transition-transform ${open ? '' : '-rotate-90'}`} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{title || L.untitled}</span>
                  <span className="block truncate text-xs text-base-content/50">
                    {[org, formatPeriod(item.startDate, item.endDate)].filter(Boolean).join(' · ') || L.toComplete}
                  </span>
                </span>
              </button>
              <div className="flex shrink-0 items-center">
                <button type="button" disabled={index === 0} onClick={() => onChange(move(items, index, index - 1))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-base-200 hover:text-base-content disabled:opacity-25" aria-label={L.up}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={index === items.length - 1} onClick={() => onChange(move(items, index, index + 1))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-base-200 hover:text-base-content disabled:opacity-25" aria-label={L.down}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}
                  className="rounded p-1.5 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label={L.del}>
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
                <Field label={L.start}>
                  <input type="date" className={inputClass} value={item.startDate}
                    onChange={(e) => update(index, { startDate: e.target.value } as Partial<T>)} />
                </Field>
                <Field label={L.end}>
                  <input type="date" className={inputClass} disabled={isCurrent} value={isCurrent ? '' : item.endDate}
                    onChange={(e) => update(index, { endDate: e.target.value } as Partial<T>)} />
                </Field>
                <label className="flex items-center gap-2 text-sm text-base-content/70 sm:col-span-2">
                  <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={isCurrent}
                    onChange={(e) => update(index, { endDate: e.target.checked ? PRESENT : '' } as Partial<T>)} />
                  {config.currentLabel}
                </label>
                <Field label={L.description} className="sm:col-span-2" hint={L.descHint}>
                  <textarea className={`${inputClass} min-h-[100px] resize-y leading-relaxed`} value={item.description}
                    placeholder={L.descPh}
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
  const L = useFormsText().exp
  return (
    <EntriesEditor<Experience>
      {...props}
      config={{
        titleKey: 'jobTitle',
        orgKey: 'companyName',
        titleLabel: L.title,
        orgLabel: L.org,
        titlePlaceholder: L.titlePh,
        orgPlaceholder: L.orgPh,
        currentLabel: L.current,
        addLabel: L.add,
        emptyLabel: L.empty,
        create: () => ({ id: uid(), jobTitle: '', companyName: '', startDate: '', endDate: '', description: '' }),
      }}
    />
  )
}

export function EducationsEditor(props: { items: Education[]; onChange: (items: Education[]) => void }) {
  const L = useFormsText().edu
  return (
    <EntriesEditor<Education>
      {...props}
      config={{
        titleKey: 'degree',
        orgKey: 'school',
        titleLabel: L.title,
        orgLabel: L.org,
        titlePlaceholder: L.titlePh,
        orgPlaceholder: L.orgPh,
        currentLabel: L.current,
        addLabel: L.add,
        emptyLabel: L.empty,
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
  const L = useFormsText()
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
          {L.add}
        </button>
      </div>
      <p className="mt-1.5 text-xs text-base-content/45">{L.tagsHint}</p>
      {items.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <span key={item.id ?? i} className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/60 py-1 ps-3 pe-1 text-sm">
              {item.name}
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))}
                className="rounded-full p-0.5 text-base-content/40 hover:bg-base-300 hover:text-base-content" aria-label={`${L.removeItem} ${item.name}`}>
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
  const L = useFormsText()
  const legacy = (value: string) => value && !languageLevels.includes(value)

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={item.id ?? index} className="flex gap-2">
          <input className={inputClass} value={item.language} placeholder={L.language}
            onChange={(e) => update(index, { language: e.target.value })} />
          <select className={`${inputClass} w-44 shrink-0`} value={item.proficiency}
            onChange={(e) => update(index, { proficiency: e.target.value })}>
            <option value="">{L.level}</option>
            {legacy(item.proficiency) && <option value={item.proficiency}>{item.proficiency}</option>}
            {languageLevels.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}
            className="shrink-0 rounded-md px-2 text-base-content/45 hover:bg-error/10 hover:text-error" aria-label={L.del}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { id: uid(), language: '', proficiency: '' }])}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-base-300 py-2.5 text-sm font-medium text-base-content/70 hover:border-primary/40 hover:bg-base-200/60 hover:text-base-content">
        <Plus className="h-4 w-4" />
        {L.addLanguage}
      </button>
    </div>
  )
}
