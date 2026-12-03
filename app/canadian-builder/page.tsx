'use client'

import { useCallback, useMemo } from 'react'
import { RotateCcw } from 'lucide-react'
import type { CanadianCV } from '../types/canadian-cv'
import PaginatedDocument from '../components/cv/PaginatedDocument'
import { BuilderShell, DesignPanel, Section, useCvPersistence } from '../components/cv/BuilderShell'
import {
  CanadianEducationEditor,
  CanadianExperiencesEditor,
  CanadianPersonalForm,
  InterestsEditor,
  ReferencesForm,
  SkillCategoriesEditor,
} from '../components/cv/canadianForms'
import {
  canadianTemplateList,
  canadianTemplates,
  type CanadianTemplateId,
} from '../components/cv/canadianTemplates'
import { uid } from '../components/cv/forms'
import { cvFonts, type FontId } from '../components/cv/fonts'
import { accentPalette, buildColors } from '../components/cv/theme'
import { slugifyFileName } from '../components/cv/exportPdf'

type CanadianSettings = { template: CanadianTemplateId; accent: string; font: FontId }
type CanadianDoc = { cv: CanadianCV; settings: CanadianSettings }

const defaultSettings: CanadianSettings = {
  template: 'standard',
  accent: accentPalette[0].value,
  font: 'inter',
}

const referenceDefaults = {
  fr: 'Références disponibles sur demande',
  en: 'References available upon request',
}

const sampleCV = (): CanadianCV => ({
  language: 'fr',
  personalDetails: {
    firstName: 'Amina',
    lastName: 'Benali',
    currentPosition: 'Analyste financière',
    email: 'amina.benali@exemple.com',
    phone: '+1 514 555 0123',
    address: 'Montréal, QC',
    linkedIn: 'linkedin.com/in/aminabenali',
    summary:
      'Analyste financière avec 6 ans d’expérience en contrôle de gestion et en modélisation. Habituée à produire des analyses claires pour la direction et à automatiser le reporting.',
  },
  experiences: [
    {
      id: uid(),
      position: 'Analyste financière',
      company: 'Groupe Horizon',
      address: 'Montréal, QC',
      startDate: '2022-03',
      endDate: '',
      current: true,
      achievements: [
        'Automatisé le reporting mensuel, réduisant le temps de clôture de 4 jours',
        'Construit un modèle de prévision de trésorerie utilisé par la direction',
      ],
    },
    {
      id: uid(),
      position: 'Contrôleuse de gestion',
      company: 'Atlas Industries',
      address: 'Alger, Algérie',
      startDate: '2018-09',
      endDate: '2022-01',
      current: false,
      achievements: [
        'Suivi budgétaire de 5 unités d’affaires (40 M$)',
        'Mise en place de tableaux de bord Power BI',
      ],
    },
  ],
  education: [
    {
      id: uid(),
      diploma: 'Master en finance d’entreprise',
      institution: 'École supérieure de commerce',
      address: 'Alger, Algérie',
      startYear: '2016',
      endYear: '2018',
      equivalence: 'Équivalent à une maîtrise québécoise (évaluation comparative du MIFI)',
    },
  ],
  skills: [
    { id: uid(), category: 'Compétences techniques', skills: ['Modélisation financière', 'Excel avancé', 'Power BI', 'SAP'] },
    { id: uid(), category: 'Langues', skills: ['Français (courant)', 'Anglais (avancé)', 'Arabe (langue maternelle)'] },
  ],
  interests: [{ id: uid(), name: 'Course à pied', description: 'Semi-marathon de Montréal 2023' }],
  references: { available: true, text: referenceDefaults.fr },
})

const emptyCV = (language: 'fr' | 'en'): CanadianCV => ({
  language,
  personalDetails: { firstName: '', lastName: '', currentPosition: '', email: '', phone: '', address: '', linkedIn: '', summary: '' },
  experiences: [],
  education: [],
  skills: [],
  interests: [],
  references: { available: true, text: referenceDefaults[language] },
})

const withIds = <T extends { id?: string }>(items: T[] | undefined | null): T[] =>
  (Array.isArray(items) ? items : []).map((item) => ({ ...item, id: item.id || uid() }))

function toSaved({ cv, settings }: CanadianDoc) {
  return { ...cv, settings }
}

function fromSaved(data: any): CanadianDoc {
  const base = emptyCV(data?.language === 'en' ? 'en' : 'fr')
  const s = data?.settings ?? {}
  return {
    cv: {
      ...base,
      personalDetails: { ...base.personalDetails, ...(data?.personalDetails ?? {}) },
      experiences: withIds<CanadianCV['experiences'][number]>(data?.experiences).map((e) => ({
        ...e,
        achievements: Array.isArray(e.achievements) ? e.achievements : [],
      })),
      education: withIds(data?.education),
      skills: withIds<CanadianCV['skills'][number]>(data?.skills).map((sk) => ({
        ...sk,
        skills: Array.isArray(sk.skills) ? sk.skills : [],
      })),
      interests: withIds(data?.interests),
      references: { ...base.references, ...(data?.references ?? {}) },
    },
    settings: {
      template: s.template && s.template in canadianTemplates ? s.template : defaultSettings.template,
      accent: typeof s.accent === 'string' ? s.accent : defaultSettings.accent,
      font: s.font && s.font in cvFonts ? s.font : defaultSettings.font,
    },
  }
}

const initialDoc = (): CanadianDoc => ({ cv: sampleCV(), settings: defaultSettings })
const nameOf = (cv: CanadianCV) =>
  [cv.personalDetails.firstName, cv.personalDetails.lastName].filter((v) => v?.trim()).join(' ')
const docTitle = (doc: CanadianDoc) => `CV canadien de ${nameOf(doc.cv) || 'Sans titre'}`

export default function CanadianBuilder() {
  const { doc, setDoc, hydrated, draftSaved, saving, save } = useCvPersistence<CanadianDoc>({
    draftKey: 'cvdiali:cv-canadien:brouillon',
    cvType: 'canadian',
    builderPath: '/canadian-builder',
    initial: initialDoc,
    fromSaved,
    toSaved,
    title: docTitle,
  })
  const { cv, settings } = doc

  const patch = useCallback(
    <K extends keyof CanadianCV>(key: K, value: CanadianCV[K]) =>
      setDoc((prev) => ({ ...prev, cv: { ...prev.cv, [key]: value } })),
    [setDoc]
  )
  const setSettings = (next: Partial<CanadianSettings>) =>
    setDoc((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }))

  const setLanguage = (language: 'fr' | 'en') =>
    setDoc((prev) => {
      const refs = prev.cv.references
      const other = language === 'fr' ? referenceDefaults.en : referenceDefaults.fr
      return {
        ...prev,
        cv: {
          ...prev.cv,
          language,
          references: refs.text === other ? { ...refs, text: referenceDefaults[language] } : refs,
        },
      }
    })

  const resetTo = (kind: 'empty' | 'sample') => {
    const message = kind === 'empty' ? 'Effacer tout le contenu du CV ?' : 'Remplacer votre contenu par l’exemple ?'
    if (!window.confirm(message)) return
    setDoc((prev) => ({ ...prev, cv: kind === 'empty' ? emptyCV(prev.cv.language) : sampleCV() }))
  }

  const template = canadianTemplates[settings.template]
  const colors = useMemo(() => buildColors(settings.accent), [settings.accent])
  const layout = useMemo(() => template.build(cv, colors), [template, cv, colors])
  const name = nameOf(cv)

  return (
    <BuilderShell
      title={name ? `CV canadien de ${name}` : 'Nouveau CV canadien'}
      fileName={slugifyFileName(name)}
      draftSaved={draftSaved}
      hydrated={hydrated}
      saving={saving}
      onSave={save}
      toolbarExtra={
        <div className="inline-flex rounded-md border border-base-300 p-0.5" role="group" aria-label="Langue du CV">
          {(['fr', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`rounded px-2.5 py-1 text-xs font-semibold uppercase ${
                cv.language === lang ? 'bg-primary text-primary-content' : 'text-base-content/60 hover:text-base-content'
              }`}
              title={lang === 'fr' ? 'CV en français' : 'CV en anglais'}
            >
              {lang}
            </button>
          ))}
        </div>
      }
      renderPreview={(scale, onPageCountChange) => (
        <PaginatedDocument
          layout={layout}
          Frame={template.Frame}
          bottomPadding={template.bottomPadding}
          colors={colors}
          fontClass={cvFonts[settings.font].className}
          scale={scale}
          onPageCountChange={onPageCountChange}
        />
      )}
      contentPanel={
        <div>
          <Section title="Informations personnelles" defaultOpen>
            <CanadianPersonalForm value={cv.personalDetails} onChange={(v) => patch('personalDetails', v)} />
          </Section>
          <Section title="Expériences" count={cv.experiences.length} defaultOpen>
            <CanadianExperiencesEditor items={cv.experiences} onChange={(v) => patch('experiences', v)} lang={cv.language} />
          </Section>
          <Section title="Formations" count={cv.education.length}>
            <CanadianEducationEditor items={cv.education} onChange={(v) => patch('education', v)} />
          </Section>
          <Section title="Compétences" count={cv.skills.length}>
            <SkillCategoriesEditor items={cv.skills} onChange={(v) => patch('skills', v)} lang={cv.language} />
          </Section>
          <Section title="Centres d’intérêt" count={cv.interests.length}>
            <InterestsEditor items={cv.interests} onChange={(v) => patch('interests', v)} />
          </Section>
          <Section title="Références">
            <ReferencesForm value={cv.references} onChange={(v) => patch('references', v)} lang={cv.language} />
          </Section>
          <div className="flex flex-wrap gap-2 px-6 py-6 pb-10">
            <button
              onClick={() => resetTo('empty')}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-base-content"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Repartir de zéro
            </button>
            <button
              onClick={() => resetTo('sample')}
              className="rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-base-content"
            >
              Charger l’exemple
            </button>
          </div>
        </div>
      }
      designPanel={
        <DesignPanel
          templates={canadianTemplateList.map((t) => ({ id: t.id, name: t.name, description: t.description, thumbnail: t.thumbnail }))}
          template={settings.template}
          onTemplate={(id) => setSettings({ template: id })}
          accent={settings.accent}
          onAccent={(accent) => setSettings({ accent })}
          font={settings.font}
          onFont={(font) => setSettings({ font })}
        >
          <div>
            <h3 className="mb-3 text-sm font-semibold">Langue du CV</h3>
            <div className="grid grid-cols-2 gap-2">
              {(['fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                    cv.language === lang ? 'border-primary ring-2 ring-primary/20' : 'border-base-300 hover:border-base-content/30'
                  }`}
                >
                  {lang === 'fr' ? 'Français' : 'English'}
                  <span className="block text-xs text-base-content/50">
                    {lang === 'fr' ? 'Québec, Nouveau-Brunswick…' : 'Ontario, Colombie-Britannique…'}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-base-content/50">
              Les titres de sections et les dates sont traduits. Votre texte reste tel que vous l’avez saisi.
            </p>
          </div>
        </DesignPanel>
      }
    />
  )
}
