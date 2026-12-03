/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useRef } from 'react'
import { ImagePlus, Info } from 'lucide-react'
import {
  cefrLevels,
  drivingLicenceCategories,
  type CefrLevel,
  type EuropassCustomSection,
  type EuropassEducation,
  type EuropassLanguage,
  type EuropassPersonal,
  type EuropassWork,
} from '@/app/types/europass'
import { Field, fileToResizedDataUrl, inputClass, uid } from './forms'
import { CardList, Chips } from './canadianForms'
import { europassPeriod } from './europassTemplates'

type Lang = 'fr' | 'en'

const textarea = `${inputClass} min-h-[96px] resize-y leading-relaxed`

/* ------------------------------------------------------------------ */
/* Informations personnelles                                           */
/* ------------------------------------------------------------------ */

export function EuropassPersonalForm({
  value,
  onChange,
  aboutMe,
  onAboutMe,
}: {
  value: EuropassPersonal
  onChange: (value: EuropassPersonal) => void
  aboutMe: string
  onAboutMe: (value: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (field: keyof EuropassPersonal) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [field]: e.target.value })

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    onChange({ ...value, photoUrl: await fileToResizedDataUrl(file) })
  }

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
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()}
            className="rounded-md border border-base-300 px-3 py-1.5 text-xs font-medium hover:bg-base-200">
            {value.photoUrl ? 'Changer la photo' : 'Ajouter une photo (facultatif)'}
          </button>
          {value.photoUrl && (
            <button type="button" onClick={() => onChange({ ...value, photoUrl: '' })}
              className="rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-error">
              Retirer
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Prénom"><input className={inputClass} value={value.firstName} onChange={set('firstName')} /></Field>
        <Field label="Nom"><input className={inputClass} value={value.lastName} onChange={set('lastName')} /></Field>
        <Field label="Intitulé (facultatif)" className="sm:col-span-2">
          <input className={inputClass} value={value.headline} onChange={set('headline')} placeholder="Ex. Ingénieure en génie civil" />
        </Field>
        <Field label="Adresse" className="sm:col-span-2">
          <input className={inputClass} value={value.address} onChange={set('address')} placeholder="Rue, code postal, ville, pays" />
        </Field>
        <Field label="Téléphone"><input className={inputClass} value={value.phone} onChange={set('phone')} /></Field>
        <Field label="Courriel"><input className={inputClass} type="email" value={value.email} onChange={set('email')} /></Field>
        <Field label="Site web ou LinkedIn" className="sm:col-span-2">
          <input className={inputClass} value={value.website} onChange={set('website')} placeholder="linkedin.com/in/..." />
        </Field>
        <Field label="Nationalité (facultatif)"><input className={inputClass} value={value.nationality} onChange={set('nationality')} /></Field>
        <Field label="Date de naissance (facultatif)">
          <input type="date" className={inputClass} value={value.dateOfBirth} onChange={set('dateOfBirth')} />
        </Field>
        <Field label="À propos de moi" className="sm:col-span-2" hint="Une ligne commençant par « - » devient une puce.">
          <textarea className={textarea} value={aboutMe} onChange={(e) => onAboutMe(e.target.value)}
            placeholder="Quelques lignes sur votre profil et votre objectif professionnel." />
        </Field>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Expérience / formation                                              */
/* ------------------------------------------------------------------ */

function PeriodFields<T extends { startDate: string; endDate: string; current: boolean }>({
  item,
  update,
  currentLabel,
}: {
  item: T
  update: (patch: Partial<T>) => void
  currentLabel: string
}) {
  return (
    <>
      <Field label="Début">
        <input type="month" className={inputClass} value={item.startDate}
          onChange={(e) => update({ startDate: e.target.value } as Partial<T>)} />
      </Field>
      <Field label="Fin">
        <input type="month" className={inputClass} value={item.current ? '' : item.endDate} disabled={item.current}
          onChange={(e) => update({ endDate: e.target.value } as Partial<T>)} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-base-content/70 sm:col-span-2">
        <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={item.current}
          onChange={(e) => update({ current: e.target.checked } as Partial<T>)} />
        {currentLabel}
      </label>
    </>
  )
}

export function WorkEditor({ items, onChange, lang }: { items: EuropassWork[]; onChange: (v: EuropassWork[]) => void; lang: Lang }) {
  return (
    <CardList<EuropassWork>
      items={items}
      onChange={onChange}
      addLabel="Ajouter une expérience"
      emptyLabel="Aucune expérience pour le moment."
      create={() => ({ id: uid(), occupation: '', employer: '', city: '', country: '', sector: '', startDate: '', endDate: '', current: false, description: '' })}
      summary={(w) => ({ title: w.occupation, subtitle: [w.employer, europassPeriod(w, lang)].filter(Boolean).join(' · ') })}
      body={(w, update) => (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Fonction ou poste occupé" className="sm:col-span-2">
            <input className={inputClass} value={w.occupation} onChange={(e) => update({ occupation: e.target.value })} />
          </Field>
          <Field label="Employeur" className="sm:col-span-2">
            <input className={inputClass} value={w.employer} onChange={(e) => update({ employer: e.target.value })} />
          </Field>
          <Field label="Ville"><input className={inputClass} value={w.city} onChange={(e) => update({ city: e.target.value })} /></Field>
          <Field label="Pays"><input className={inputClass} value={w.country} onChange={(e) => update({ country: e.target.value })} /></Field>
          <PeriodFields item={w} update={update} currentLabel="J’occupe actuellement ce poste" />
          <Field label="Principales activités et responsabilités" className="sm:col-span-2" hint="Une ligne commençant par « - » devient une puce.">
            <textarea className={textarea} value={w.description} onChange={(e) => update({ description: e.target.value })} />
          </Field>
          <Field label="Secteur d’activité (facultatif)" className="sm:col-span-2">
            <input className={inputClass} value={w.sector} onChange={(e) => update({ sector: e.target.value })} placeholder="Ex. Construction, Santé" />
          </Field>
        </div>
      )}
    />
  )
}

const eqfHelp: Record<string, string> = {
  '1': 'Fin de scolarité obligatoire',
  '2': 'Formation professionnelle de base',
  '3': 'CAP / BEP',
  '4': 'Baccalauréat',
  '5': 'Bac +2 (BTS, DUT)',
  '6': 'Licence, Bachelor',
  '7': 'Master, ingénieur',
  '8': 'Doctorat',
}

export function EducationEditor({ items, onChange, lang }: { items: EuropassEducation[]; onChange: (v: EuropassEducation[]) => void; lang: Lang }) {
  return (
    <CardList<EuropassEducation>
      items={items}
      onChange={onChange}
      addLabel="Ajouter une formation"
      emptyLabel="Aucune formation pour le moment."
      create={() => ({ id: uid(), qualification: '', organisation: '', city: '', country: '', fieldOfStudy: '', eqfLevel: '', finalGrade: '', startDate: '', endDate: '', current: false, description: '' })}
      summary={(e) => ({ title: e.qualification, subtitle: [e.organisation, europassPeriod(e, lang)].filter(Boolean).join(' · ') })}
      body={(e, update) => (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Intitulé du diplôme ou de la certification" className="sm:col-span-2">
            <input className={inputClass} value={e.qualification} onChange={(ev) => update({ qualification: ev.target.value })} />
          </Field>
          <Field label="Établissement" className="sm:col-span-2">
            <input className={inputClass} value={e.organisation} onChange={(ev) => update({ organisation: ev.target.value })} />
          </Field>
          <Field label="Ville"><input className={inputClass} value={e.city} onChange={(ev) => update({ city: ev.target.value })} /></Field>
          <Field label="Pays"><input className={inputClass} value={e.country} onChange={(ev) => update({ country: ev.target.value })} /></Field>
          <PeriodFields item={e} update={update} currentLabel="Formation en cours" />
          <Field label="Domaine(s) d’études"><input className={inputClass} value={e.fieldOfStudy} onChange={(ev) => update({ fieldOfStudy: ev.target.value })} /></Field>
          <Field label="Niveau CEC (facultatif)" hint={e.eqfLevel ? `Correspond à peu près à : ${eqfHelp[e.eqfLevel]}` : 'Cadre européen des certifications, de 1 à 8.'}>
            <select className={inputClass} value={e.eqfLevel} onChange={(ev) => update({ eqfLevel: ev.target.value })}>
              <option value="">Non précisé</option>
              {Object.keys(eqfHelp).map((n) => <option key={n} value={n}>Niveau {n}</option>)}
            </select>
          </Field>
          <Field label="Note finale (facultatif)" className="sm:col-span-2">
            <input className={inputClass} value={e.finalGrade} onChange={(ev) => update({ finalGrade: ev.target.value })} placeholder="Ex. Mention bien" />
          </Field>
          <Field label="Description (facultatif)" className="sm:col-span-2">
            <textarea className={textarea} value={e.description} onChange={(ev) => update({ description: ev.target.value })} />
          </Field>
        </div>
      )}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Langues (CECRL)                                                     */
/* ------------------------------------------------------------------ */

const skillFields: { key: keyof EuropassLanguage; label: string; group: string }[] = [
  { key: 'listening', label: 'Compréhension orale', group: 'Compréhension' },
  { key: 'reading', label: 'Compréhension écrite', group: 'Compréhension' },
  { key: 'spokenProduction', label: 'Production orale', group: 'Expression orale' },
  { key: 'spokenInteraction', label: 'Interaction orale', group: 'Expression orale' },
  { key: 'writing', label: 'Expression écrite', group: 'Expression écrite' },
]

export function EuropassLanguagesEditor({
  motherTongues,
  onMotherTongues,
  items,
  onChange,
}: {
  motherTongues: string[]
  onMotherTongues: (v: string[]) => void
  items: EuropassLanguage[]
  onChange: (v: EuropassLanguage[]) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <span className="mb-1.5 block text-xs font-medium text-base-content/70">Langue(s) maternelle(s)</span>
        <Chips values={motherTongues} onChange={onMotherTongues} placeholder="Ex. Arabe, Tamazight" />
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium text-base-content/70">Autre(s) langue(s)</span>
        <CardList<EuropassLanguage>
          items={items}
          onChange={onChange}
          addLabel="Ajouter une langue"
          emptyLabel="Aucune autre langue pour le moment."
          create={() => ({ id: uid(), language: '', listening: '', reading: '', spokenProduction: '', spokenInteraction: '', writing: '', certificates: '' })}
          summary={(l) => ({
            title: l.language,
            subtitle: skillFields.map((f) => (l[f.key] as string) || '—').join(' · '),
          })}
          body={(l, update) => (
            <div className="space-y-3">
              <Field label="Langue">
                <input className={inputClass} value={l.language} onChange={(e) => update({ language: e.target.value })} placeholder="Ex. Anglais" />
              </Field>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {skillFields.map((f) => (
                  <Field key={f.key} label={f.label}>
                    <select className={inputClass} value={l[f.key] as string}
                      onChange={(e) => update({ [f.key]: e.target.value as CefrLevel } as Partial<EuropassLanguage>)}>
                      <option value="">—</option>
                      {cefrLevels.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                    </select>
                  </Field>
                ))}
                <div className="flex items-end">
                  <button type="button"
                    onClick={() => {
                      const level = l.listening || l.reading || l.spokenProduction || l.spokenInteraction || l.writing
                      if (level) update({ listening: level, reading: level, spokenProduction: level, spokenInteraction: level, writing: level })
                    }}
                    className="w-full rounded-md border border-base-300 px-2 py-2 text-xs text-base-content/70 hover:bg-base-200">
                    Même niveau partout
                  </button>
                </div>
              </div>
              <Field label="Diplômes ou certificats (facultatif)">
                <input className={inputClass} value={l.certificates} onChange={(e) => update({ certificates: e.target.value })} placeholder="Ex. TOEIC 905 (2023), DELF B2" />
              </Field>
            </div>
          )}
        />
      </div>

      <div className="flex gap-2 rounded-lg bg-base-200/70 p-3 text-xs leading-relaxed text-base-content/65">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Niveaux du Cadre européen commun de référence pour les langues (CECRL) : A1 et A2, utilisateur élémentaire ;
          B1 et B2, utilisateur indépendant ; C1 et C2, utilisateur expérimenté. La grille d’auto-évaluation officielle
          est disponible sur le site Europass.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Compétences, permis, rubriques libres                               */
/* ------------------------------------------------------------------ */

export function TextBlock({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <Field label={label}>
      <textarea className={textarea} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </Field>
  )
}

export function DrivingLicenceEditor({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (cat: string) =>
    onChange(value.includes(cat) ? value.filter((c) => c !== cat) : drivingLicenceCategories.filter((c) => c === cat || value.includes(c)))
  return (
    <div className="flex flex-wrap gap-1.5">
      {drivingLicenceCategories.map((cat) => {
        const active = value.includes(cat)
        return (
          <button key={cat} type="button" onClick={() => toggle(cat)}
            className={`min-w-[2.75rem] rounded-md border px-2.5 py-1.5 text-sm font-medium transition-colors ${
              active ? 'border-primary bg-primary text-primary-content' : 'border-base-300 text-base-content/70 hover:bg-base-200'
            }`}>
            {cat}
          </button>
        )
      })}
    </div>
  )
}

export function CustomSectionsEditor({ items, onChange }: { items: EuropassCustomSection[]; onChange: (v: EuropassCustomSection[]) => void }) {
  return (
    <CardList<EuropassCustomSection>
      items={items}
      onChange={onChange}
      addLabel="Ajouter une rubrique"
      emptyLabel="Publications, projets, bénévolat, distinctions… Ajoutez les rubriques utiles."
      create={() => ({ id: uid(), title: '', content: '' })}
      summary={(s) => ({ title: s.title, subtitle: s.content.split('\n')[0] ?? '' })}
      body={(s, update) => (
        <div className="space-y-3">
          <Field label="Titre de la rubrique">
            <input className={inputClass} value={s.title} onChange={(e) => update({ title: e.target.value })} placeholder="Ex. Bénévolat" />
          </Field>
          <Field label="Contenu" hint="Une ligne commençant par « - » devient une puce.">
            <textarea className={textarea} value={s.content} onChange={(e) => update({ content: e.target.value })} />
          </Field>
        </div>
      )}
    />
  )
}
