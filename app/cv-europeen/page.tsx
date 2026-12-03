'use client'

import { useCallback, useMemo } from 'react'
import { ExternalLink, RotateCcw } from 'lucide-react'
import type { EuropassCV } from '../types/europass'
import PaginatedDocument from '../components/cv/PaginatedDocument'
import { BuilderShell, DesignPanel, Section, useCvPersistence } from '../components/cv/BuilderShell'
import {
  CustomSectionsEditor,
  DrivingLicenceEditor,
  EducationEditor,
  EuropassLanguagesEditor,
  EuropassPersonalForm,
  TextBlock,
  WorkEditor,
} from '../components/cv/europassForms'
import { Chips } from '../components/cv/canadianForms'
import { europassTemplateList, europassTemplates, type EuropassTemplateId } from '../components/cv/europassTemplates'
import { uid } from '../components/cv/forms'
import { cvFonts, type FontId } from '../components/cv/fonts'
import { accentPalette, buildColors } from '../components/cv/theme'
import { slugifyFileName } from '../components/cv/exportPdf'

type EuropassSettings = { template: EuropassTemplateId; accent: string; font: FontId }
type EuropassDoc = { cv: EuropassCV; settings: EuropassSettings }

const defaultSettings: EuropassSettings = {
  template: 'europass',
  accent: accentPalette.find((c) => c.name === 'Bleu')?.value ?? accentPalette[0].value,
  font: 'inter',
}

const sampleCV = (): EuropassCV => ({
  language: 'fr',
  personal: {
    firstName: 'Karim',
    lastName: 'Haddad',
    headline: 'Ingénieur en génie civil',
    email: 'karim.haddad@exemple.com',
    phone: '+33 6 12 34 56 78',
    address: '12 rue des Lilas, 69003 Lyon, France',
    website: 'linkedin.com/in/karimhaddad',
    nationality: 'Algérienne',
    dateOfBirth: '1994-05-14',
    photoUrl: '',
  },
  aboutMe:
    'Ingénieur en génie civil avec 7 ans d’expérience en conduite de travaux et en calcul de structures. Habitué aux chantiers multi-lots et au travail avec des équipes internationales.',
  work: [
    {
      id: uid(),
      occupation: 'Ingénieur travaux',
      employer: 'Bâtir Rhône SAS',
      city: 'Lyon',
      country: 'France',
      sector: 'Construction',
      startDate: '2021-02',
      endDate: '',
      current: true,
      description:
        '- Pilotage de chantiers de logements collectifs (jusqu’à 120 logements)\n- Coordination de 8 sous-traitants et suivi du planning\n- Suivi budgétaire et réception des travaux',
    },
    {
      id: uid(),
      occupation: 'Ingénieur structure',
      employer: 'Cosider Construction',
      city: 'Alger',
      country: 'Algérie',
      sector: 'Bâtiment et travaux publics',
      startDate: '2017-09',
      endDate: '2021-01',
      current: false,
      description: '- Dimensionnement d’ouvrages en béton armé (Eurocodes)\n- Rédaction des notes de calcul et plans d’exécution',
    },
  ],
  education: [
    {
      id: uid(),
      qualification: 'Diplôme d’ingénieur d’État en génie civil',
      organisation: 'École nationale polytechnique',
      city: 'Alger',
      country: 'Algérie',
      fieldOfStudy: 'Génie civil',
      eqfLevel: '7',
      finalGrade: 'Mention bien',
      startDate: '2012-09',
      endDate: '2017-07',
      current: false,
      description: '',
    },
  ],
  motherTongues: ['Arabe'],
  languages: [
    { id: uid(), language: 'Français', listening: 'C2', reading: 'C2', spokenProduction: 'C1', spokenInteraction: 'C1', writing: 'C1', certificates: 'TCF tout public (2020)' },
    { id: uid(), language: 'Anglais', listening: 'B2', reading: 'B2', spokenProduction: 'B1', spokenInteraction: 'B1', writing: 'B1', certificates: '' },
  ],
  digitalSkills: ['AutoCAD', 'Robot Structural Analysis', 'MS Project', 'Pack Office'],
  communicationSkills: 'Animation de réunions de chantier et rédaction de comptes rendus.',
  organisationalSkills: 'Planification et suivi de plusieurs chantiers en parallèle.',
  jobRelatedSkills: '',
  drivingLicence: ['B'],
  hobbies: 'Football en club, randonnée.',
  customSections: [],
})

const emptyCV = (language: 'fr' | 'en'): EuropassCV => ({
  language,
  personal: { firstName: '', lastName: '', headline: '', email: '', phone: '', address: '', website: '', nationality: '', dateOfBirth: '', photoUrl: '' },
  aboutMe: '',
  work: [],
  education: [],
  motherTongues: [],
  languages: [],
  digitalSkills: [],
  communicationSkills: '',
  organisationalSkills: '',
  jobRelatedSkills: '',
  drivingLicence: [],
  hobbies: '',
  customSections: [],
})

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])
const withIds = <T extends { id?: string }>(items: unknown): T[] =>
  list<T>(items).map((item) => ({ ...item, id: item.id || uid() }))
const str = (value: unknown) => (typeof value === 'string' ? value : '')

function toSaved({ cv, settings }: EuropassDoc) {
  return { ...cv, settings }
}

function fromSaved(data: any): EuropassDoc {
  const base = emptyCV(data?.language === 'en' ? 'en' : 'fr')
  const s = data?.settings ?? {}
  return {
    cv: {
      ...base,
      personal: { ...base.personal, ...(data?.personal ?? {}) },
      aboutMe: str(data?.aboutMe),
      work: withIds(data?.work),
      education: withIds(data?.education),
      motherTongues: list<string>(data?.motherTongues),
      languages: withIds(data?.languages),
      digitalSkills: list<string>(data?.digitalSkills),
      communicationSkills: str(data?.communicationSkills),
      organisationalSkills: str(data?.organisationalSkills),
      jobRelatedSkills: str(data?.jobRelatedSkills),
      drivingLicence: list<string>(data?.drivingLicence),
      hobbies: str(data?.hobbies),
      customSections: withIds(data?.customSections),
    },
    settings: {
      template: s.template && s.template in europassTemplates ? s.template : defaultSettings.template,
      accent: typeof s.accent === 'string' ? s.accent : defaultSettings.accent,
      font: s.font && s.font in cvFonts ? s.font : defaultSettings.font,
    },
  }
}

const initialDoc = (): EuropassDoc => ({ cv: sampleCV(), settings: defaultSettings })
const nameOf = (cv: EuropassCV) => [cv.personal.firstName, cv.personal.lastName].filter((v) => v?.trim()).join(' ')
const docTitle = (doc: EuropassDoc) => `CV européen de ${nameOf(doc.cv) || 'Sans titre'}`

export default function EuropassBuilder() {
  const { doc, setDoc, hydrated, draftSaved, saving, save } = useCvPersistence<EuropassDoc>({
    draftKey: 'cvdiali:cv-europeen:brouillon',
    cvType: 'europass',
    builderPath: '/cv-europeen',
    initial: initialDoc,
    fromSaved,
    toSaved,
    title: docTitle,
  })
  const { cv, settings } = doc

  const patch = useCallback(
    <K extends keyof EuropassCV>(key: K, value: EuropassCV[K]) =>
      setDoc((prev) => ({ ...prev, cv: { ...prev.cv, [key]: value } })),
    [setDoc]
  )
  const setSettings = (next: Partial<EuropassSettings>) =>
    setDoc((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }))
  const setLanguage = (language: 'fr' | 'en') => patch('language', language)

  const resetTo = (kind: 'empty' | 'sample') => {
    const message = kind === 'empty' ? 'Effacer tout le contenu du CV ?' : 'Remplacer votre contenu par l’exemple ?'
    if (!window.confirm(message)) return
    setDoc((prev) => ({ ...prev, cv: kind === 'empty' ? emptyCV(prev.cv.language) : sampleCV() }))
  }

  const template = europassTemplates[settings.template]
  const colors = useMemo(() => buildColors(settings.accent), [settings.accent])
  const layout = useMemo(() => template.build(cv, colors), [template, cv, colors])
  const name = nameOf(cv)
  const skillsCount =
    cv.digitalSkills.length +
    [cv.communicationSkills, cv.organisationalSkills, cv.jobRelatedSkills].filter((v) => v.trim()).length

  return (
    <BuilderShell
      title={name ? `CV européen de ${name}` : 'Nouveau CV européen'}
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
          <div className="mx-6 mt-5 rounded-lg border border-base-300 bg-base-200/60 p-3 text-xs leading-relaxed text-base-content/70">
            Ce CV reprend la structure et les rubriques du format Europass : grille d’auto-évaluation des langues (CECRL),
            niveaux de diplôme (CEC), compétences numériques et permis de conduire. Ce n’est pas le document officiel de
            la Commission européenne. Si une candidature l’exige, créez-le aussi sur{' '}
            <a
              href="https://europass.europa.eu/fr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
            >
              europass.europa.eu <ExternalLink className="h-3 w-3" />
            </a>
            .
          </div>
          <Section title="Informations personnelles" defaultOpen>
            <EuropassPersonalForm
              value={cv.personal}
              onChange={(v) => patch('personal', v)}
              aboutMe={cv.aboutMe}
              onAboutMe={(v) => patch('aboutMe', v)}
            />
          </Section>
          <Section title="Expérience professionnelle" count={cv.work.length} defaultOpen>
            <WorkEditor items={cv.work} onChange={(v) => patch('work', v)} lang={cv.language} />
          </Section>
          <Section title="Éducation et formation" count={cv.education.length}>
            <EducationEditor items={cv.education} onChange={(v) => patch('education', v)} lang={cv.language} />
          </Section>
          <Section title="Compétences linguistiques" count={cv.motherTongues.length + cv.languages.length}>
            <EuropassLanguagesEditor
              motherTongues={cv.motherTongues}
              onMotherTongues={(v) => patch('motherTongues', v)}
              items={cv.languages}
              onChange={(v) => patch('languages', v)}
            />
          </Section>
          <Section title="Compétences" count={skillsCount}>
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-base-content/70">Compétences numériques</span>
                <Chips values={cv.digitalSkills} onChange={(v) => patch('digitalSkills', v)} placeholder="Ex. Excel, AutoCAD, Python" />
              </div>
              <TextBlock label="Compétences en communication" value={cv.communicationSkills} onChange={(v) => patch('communicationSkills', v)} />
              <TextBlock label="Compétences organisationnelles" value={cv.organisationalSkills} onChange={(v) => patch('organisationalSkills', v)} />
              <TextBlock label="Compétences professionnelles" value={cv.jobRelatedSkills} onChange={(v) => patch('jobRelatedSkills', v)} />
            </div>
          </Section>
          <Section title="Permis de conduire" count={cv.drivingLicence.length}>
            <DrivingLicenceEditor value={cv.drivingLicence} onChange={(v) => patch('drivingLicence', v)} />
          </Section>
          <Section title="Loisirs et centres d’intérêt">
            <TextBlock label="Loisirs" value={cv.hobbies} onChange={(v) => patch('hobbies', v)} />
          </Section>
          <Section title="Rubriques supplémentaires" count={cv.customSections.length}>
            <CustomSectionsEditor items={cv.customSections} onChange={(v) => patch('customSections', v)} />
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
          templates={europassTemplateList.map((t) => ({ id: t.id, name: t.name, description: t.description, thumbnail: t.thumbnail }))}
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
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-base-content/50">
              Les titres de rubriques, la grille des langues et les dates sont traduits. Votre texte reste tel que vous l’avez saisi.
            </p>
          </div>
        </DesignPanel>
      }
    />
  )
}
