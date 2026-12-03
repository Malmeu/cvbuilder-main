import React from 'react'
import { Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { EuropassCV, EuropassEducation, EuropassLanguage, EuropassWork } from '@/app/types/europass'
import type { Block, CVColors, PageFrameProps, TemplateLayout } from './types'
import type { ThumbnailId } from './TemplateThumbnail'
import { Photo, RichText } from './parts'

export type EuropassTemplateId = 'europass' | 'europass-moderne'

export type EuropassTemplateDef = {
  id: EuropassTemplateId
  name: string
  description: string
  thumbnail: ThumbnailId
  bottomPadding: number
  build: (cv: EuropassCV, colors: CVColors) => TemplateLayout
  Frame: (props: PageFrameProps) => JSX.Element
}

export const europassLabels = {
  fr: {
    personal: 'Informations personnelles',
    nationality: 'Nationalité',
    dateOfBirth: 'Date de naissance',
    aboutMe: 'À propos de moi',
    work: 'Expérience professionnelle',
    education: 'Éducation et formation',
    sector: 'Secteur',
    field: 'Domaine(s) d’études',
    eqf: 'Niveau CEC',
    grade: 'Note finale',
    languages: 'Compétences linguistiques',
    motherTongue: 'Langue(s) maternelle(s)',
    otherLanguages: 'Autre(s) langue(s)',
    understanding: 'Compréhension',
    speaking: 'Expression orale',
    writing: 'Expression écrite',
    listening: 'Compréhension orale',
    reading: 'Compréhension écrite',
    spokenProduction: 'Production orale',
    spokenInteraction: 'Interaction orale',
    cefrNote:
      'Niveaux : A1 et A2 : utilisateur élémentaire ; B1 et B2 : utilisateur indépendant ; C1 et C2 : utilisateur expérimenté. Cadre européen commun de référence pour les langues.',
    digital: 'Compétences numériques',
    communication: 'Compétences en communication et relations interpersonnelles',
    organisational: 'Compétences organisationnelles',
    jobRelated: 'Compétences professionnelles',
    driving: 'Permis de conduire',
    hobbies: 'Loisirs et centres d’intérêt',
    present: 'Aujourd’hui',
    months: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  },
  en: {
    personal: 'Personal information',
    nationality: 'Nationality',
    dateOfBirth: 'Date of birth',
    aboutMe: 'About me',
    work: 'Work experience',
    education: 'Education and training',
    sector: 'Business or sector',
    field: 'Field(s) of study',
    eqf: 'EQF level',
    grade: 'Final grade',
    languages: 'Language skills',
    motherTongue: 'Mother tongue(s)',
    otherLanguages: 'Other language(s)',
    understanding: 'Understanding',
    speaking: 'Speaking',
    writing: 'Writing',
    listening: 'Listening',
    reading: 'Reading',
    spokenProduction: 'Spoken production',
    spokenInteraction: 'Spoken interaction',
    cefrNote:
      'Levels: A1 and A2: basic user; B1 and B2: independent user; C1 and C2: proficient user. Common European Framework of Reference for Languages.',
    digital: 'Digital skills',
    communication: 'Communication and interpersonal skills',
    organisational: 'Organisational skills',
    jobRelated: 'Job-related skills',
    driving: 'Driving licence',
    hobbies: 'Hobbies and interests',
    present: 'Current',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
}

type Labels = (typeof europassLabels)['fr']

const has = (v?: string) => Boolean(v?.trim())
const colon = (lang: 'fr' | 'en') => (lang === 'fr' ? ' : ' : ': ')

function formatMonth(value: string, l: Labels) {
  const m = /^(\d{4})-(\d{2})/.exec(value ?? '')
  if (!m) return value ?? ''
  return `${l.months[Number(m[2]) - 1] ?? ''} ${m[1]}`.trim()
}

export function europassPeriod(item: { startDate: string; endDate: string; current: boolean }, lang: 'fr' | 'en') {
  const l = europassLabels[lang]
  const s = formatMonth(item.startDate, l)
  const e = item.current ? l.present : formatMonth(item.endDate, l)
  return s && e ? `${s} – ${e}` : s || e
}

function formatBirth(value: string, lang: 'fr' | 'en') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '')
  if (!m) return value
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const place = (city: string, country: string) => [city, country].filter(has).join(', ')

const visibleWork = (cv: EuropassCV) => cv.work.filter((w) => has(w.occupation) || has(w.employer) || has(w.description))
const visibleEducation = (cv: EuropassCV) => cv.education.filter((e) => has(e.qualification) || has(e.organisation))
const visibleLanguages = (cv: EuropassCV) => cv.languages.filter((l) => has(l.language))

/* ------------------------------------------------------------------ */
/* Éléments partagés                                                    */
/* ------------------------------------------------------------------ */

function WorkBody({ w, cv, col, withDates }: { w: EuropassWork; cv: EuropassCV; col: CVColors; withDates: boolean }) {
  const l = europassLabels[cv.language]
  return (
    <div>
      {withDates && (
        <div className="text-[11.5px]" style={{ color: col.muted }}>
          {[europassPeriod(w, cv.language), place(w.city, w.country)].filter(has).join('  ·  ')}
        </div>
      )}
      <div className="text-[13.5px] font-semibold" style={{ color: col.accentDark }}>{w.occupation}</div>
      <div className="text-[12.5px]">
        {w.employer}
        {!withDates && has(place(w.city, w.country)) && <span style={{ color: col.muted }}> — {place(w.city, w.country)}</span>}
      </div>
      <RichText text={w.description} className="mt-1 text-[12.5px] leading-relaxed" bulletColor={col.accent} />
      {has(w.sector) && (
        <div className="mt-1 text-[12px]" style={{ color: col.muted }}>
          {l.sector}{colon(cv.language)}{w.sector}
        </div>
      )}
    </div>
  )
}

function EducationBody({ e, cv, col, withDates }: { e: EuropassEducation; cv: EuropassCV; col: CVColors; withDates: boolean }) {
  const l = europassLabels[cv.language]
  const details = [
    has(e.fieldOfStudy) ? `${l.field}${colon(cv.language)}${e.fieldOfStudy}` : '',
    has(e.eqfLevel) ? `${l.eqf}${colon(cv.language)}${e.eqfLevel}` : '',
    has(e.finalGrade) ? `${l.grade}${colon(cv.language)}${e.finalGrade}` : '',
  ].filter(Boolean)
  return (
    <div>
      {withDates && (
        <div className="text-[11.5px]" style={{ color: col.muted }}>
          {[europassPeriod(e, cv.language), place(e.city, e.country)].filter(has).join('  ·  ')}
        </div>
      )}
      <div className="text-[13.5px] font-semibold" style={{ color: col.accentDark }}>{e.qualification}</div>
      <div className="text-[12.5px]">
        {e.organisation}
        {!withDates && has(place(e.city, e.country)) && <span style={{ color: col.muted }}> — {place(e.city, e.country)}</span>}
      </div>
      {details.length > 0 && (
        <div className="mt-0.5 text-[12px]" style={{ color: col.muted }}>{details.join('  ·  ')}</div>
      )}
      <RichText text={e.description} className="mt-1 text-[12.5px] leading-relaxed" bulletColor={col.accent} />
    </div>
  )
}

type Entry = { id: string; label?: React.ReactNode; node: React.ReactNode; keepWithNext?: boolean }

/** Grille d’auto-évaluation des langues (CECRL), découpée en blocs pour la pagination. */
function languageGridBlocks(cv: EuropassCV, col: CVColors, prefix: string, wrap: (id: string, node: React.ReactNode, first: boolean) => Entry): Entry[] {
  const l = europassLabels[cv.language]
  const langs = visibleLanguages(cv)
  if (!langs.length) return []
  const grid = 'grid grid-cols-[1.25fr_repeat(5,1fr)] gap-px text-center'
  const cell = 'flex items-center justify-center px-1 py-1.5'
  const header = (
    <div className="text-[10px] font-semibold uppercase leading-tight tracking-wide" style={{ color: col.accentDark }}>
      <div className={grid}>
        <div />
        <div className={`${cell} col-span-2`} style={{ background: col.accentSoft }}>{l.understanding}</div>
        <div className={`${cell} col-span-2`} style={{ background: col.accentSoft }}>{l.speaking}</div>
        <div className={cell} style={{ background: col.accentSoft }}>{l.writing}</div>
      </div>
      <div className={`${grid} mt-px font-medium normal-case tracking-normal`} style={{ color: col.muted }}>
        <div />
        {[l.listening, l.reading, l.spokenProduction, l.spokenInteraction, ''].map((label, i) => (
          <div key={i} className={`${cell} text-[10px]`} style={{ background: col.accentSoft }}>{label}</div>
        ))}
      </div>
    </div>
  )
  const row = (lang: EuropassLanguage) => {
    const levels = [lang.listening, lang.reading, lang.spokenProduction, lang.spokenInteraction, lang.writing]
    return (
      <div>
        <div className={`${grid} mt-px`}>
          <div className={`${cell} justify-start text-left text-[12.5px] font-semibold`} style={{ background: col.accentSoft }}>
            {lang.language}
          </div>
          {levels.map((level, i) => (
            <div key={i} className={`${cell} text-[12.5px] font-semibold`} style={{ background: col.accentSoft, color: col.accentDark }}>
              {level || '—'}
            </div>
          ))}
        </div>
        {has(lang.certificates) && (
          <div className="px-1 pt-1 text-left text-[11.5px] italic" style={{ color: col.muted }}>{lang.certificates}</div>
        )}
      </div>
    )
  }
  // La grille reste d’un seul tenant : un tableau coupé entre deux pages perdrait son en-tête.
  const table = (
    <div>
      {header}
      {langs.map((lang, i) => <React.Fragment key={lang.id ?? i}>{row(lang)}</React.Fragment>)}
    </div>
  )
  return [
    { ...wrap(`${prefix}-grid`, table, true), keepWithNext: true },
    wrap(`${prefix}-cefr`, <p className="mt-1.5 text-[10.5px] leading-snug" style={{ color: col.muted }}>{l.cefrNote}</p>, false),
  ]
}

const ContactLines = ({ cv, col }: { cv: EuropassCV; col: CVColors }) => {
  const p = cv.personal
  const l = europassLabels[cv.language]
  const items = [
    { key: 'address', icon: MapPin, value: p.address },
    { key: 'phone', icon: Phone, value: p.phone },
    { key: 'email', icon: Mail, value: p.email },
    { key: 'web', icon: Globe, value: p.website },
  ].filter((i) => has(i.value))
  const facts = [
    has(p.nationality) ? `${l.nationality}${colon(cv.language)}${p.nationality}` : '',
    has(p.dateOfBirth) ? `${l.dateOfBirth}${colon(cv.language)}${formatBirth(p.dateOfBirth, cv.language)}` : '',
  ].filter(Boolean)
  return (
    <div className="text-[12px]">
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {items.map(({ key, icon: Icon, value }) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: col.accent }} />
            <span className="[overflow-wrap:anywhere]">{value}</span>
          </span>
        ))}
      </div>
      {facts.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-5" style={{ color: col.muted }}>
          {facts.map((f) => <span key={f}>{f}</span>)}
        </div>
      )}
    </div>
  )
}

type SectionSpec = { id: string; title: string; entries: Entry[] }

/** Sections du CV, dans l’ordre Europass. */
function sections(cv: EuropassCV, col: CVColors, withDates: boolean): SectionSpec[] {
  const l = europassLabels[cv.language]
  const text = (id: string, value: string): Entry[] =>
    has(value) ? [{ id, node: <RichText text={value} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }] : []
  const langLabel = (first: boolean) => (first ? l.otherLanguages : undefined)

  const skillEntries: Entry[] = [
    ...(cv.digitalSkills.filter(has).length
      ? [{ id: 'digital', label: l.digital, node: <p className="text-[12.5px] leading-relaxed">{cv.digitalSkills.filter(has).join('  |  ')}</p> }]
      : []),
    ...(has(cv.communicationSkills) ? [{ id: 'comm', label: l.communication, node: <RichText text={cv.communicationSkills} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }] : []),
    ...(has(cv.organisationalSkills) ? [{ id: 'orga', label: l.organisational, node: <RichText text={cv.organisationalSkills} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }] : []),
    ...(has(cv.jobRelatedSkills) ? [{ id: 'job', label: l.jobRelated, node: <RichText text={cv.jobRelatedSkills} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }] : []),
  ]

  return [
    { id: 'about', title: l.aboutMe, entries: text('about-text', cv.aboutMe) },
    {
      id: 'work',
      title: l.work,
      entries: visibleWork(cv).map((w, i) => ({
        id: `work-${i}`,
        label: (
          <>
            <div>{europassPeriod(w, cv.language)}</div>
            {has(place(w.city, w.country)) && <div className="mt-0.5 font-normal normal-case opacity-80">{place(w.city, w.country)}</div>}
          </>
        ),
        node: <WorkBody w={w} cv={cv} col={col} withDates={withDates} />,
      })),
    },
    {
      id: 'edu',
      title: l.education,
      entries: visibleEducation(cv).map((e, i) => ({
        id: `edu-${i}`,
        label: (
          <>
            <div>{europassPeriod(e, cv.language)}</div>
            {has(place(e.city, e.country)) && <div className="mt-0.5 font-normal normal-case opacity-80">{place(e.city, e.country)}</div>}
          </>
        ),
        node: <EducationBody e={e} cv={cv} col={col} withDates={withDates} />,
      })),
    },
    {
      id: 'langs',
      title: l.languages,
      entries: [
        ...(cv.motherTongues.filter(has).length
          ? [{
              id: 'mother',
              label: l.motherTongue,
              node: (
                <p className="text-[12.5px]">
                  {!withDates ? null : <span className="font-semibold">{l.motherTongue}{colon(cv.language)}</span>}
                  {cv.motherTongues.filter(has).join(', ')}
                </p>
              ),
            }]
          : []),
        ...languageGridBlocks(cv, col, 'lg', (id, node, first) => ({ id, node, label: langLabel(first) })),
      ],
    },
    { id: 'skills', title: cv.language === 'fr' ? 'Compétences' : 'Skills', entries: skillEntries },
    {
      id: 'driving',
      title: l.driving,
      entries: cv.drivingLicence.length
        ? [{ id: 'driving-list', node: <p className="text-[12.5px]">{cv.drivingLicence.join(', ')}</p> }]
        : [],
    },
    { id: 'hobbies', title: l.hobbies, entries: text('hobbies-text', cv.hobbies) },
    ...cv.customSections
      .filter((s) => has(s.title) && has(s.content))
      .map((s, i) => ({ id: `custom-${i}`, title: s.title, entries: text(`custom-${i}-text`, s.content) })),
  ].filter((s) => s.entries.length > 0)
}

/* ------------------------------------------------------------------ */
/* Europass : colonne d’intitulés à gauche, filet vertical              */
/* ------------------------------------------------------------------ */

const LABEL_WIDTH = 168

const europass: EuropassTemplateDef = {
  id: 'europass',
  name: 'Europass',
  description: 'Mise en page européenne : intitulés et dates dans la marge gauche.',
  thumbnail: 'eu-classique',
  bottomPadding: 48,
  build: (cv, col) => {
    const row = (id: string, label: React.ReactNode, node: React.ReactNode, opts: { heading?: boolean; keepWithNext?: boolean } = {}): Block => ({
      id,
      keepWithNext: opts.keepWithNext,
      node: (
        <div className="grid" style={{ gridTemplateColumns: `${LABEL_WIDTH}px 1fr` }}>
          <div
            className={`border-r pr-4 text-right ${opts.heading ? 'pb-2 pt-5 text-[12px] font-bold uppercase tracking-[0.08em]' : 'pb-3 text-[11.5px] font-medium leading-snug'}`}
            style={{ borderColor: col.accentMuted, color: opts.heading ? col.accent : col.muted }}
          >
            {label}
          </div>
          <div className={`pl-5 ${opts.heading ? 'flex items-end pb-[13px] pt-5' : 'pb-3'}`}>{node}</div>
        </div>
      ),
    })

    const blocks: Block[] = []
    for (const s of sections(cv, col, false)) {
      blocks.push(row(`${s.id}-title`, s.title, <div className="h-px w-full" style={{ background: col.accentMuted }} />, { heading: true, keepWithNext: true }))
      for (const e of s.entries) blocks.push(row(e.id, e.label, e.node, { keepWithNext: e.keepWithNext }))
    }

    const p = cv.personal
    return {
      header: (
        <header className="grid" style={{ gridTemplateColumns: `${LABEL_WIDTH}px 1fr` }}>
          <div className="flex justify-end border-r pb-4 pr-4" style={{ borderColor: col.accentMuted }}>
            <Photo personal={p} size={112} />
          </div>
          <div className="pb-4 pl-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: col.accent }}>
              {europassLabels[cv.language].personal}
            </div>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight">{[p.firstName, p.lastName].filter(has).join(' ')}</h1>
            {has(p.headline) && <div className="text-[14px]" style={{ color: col.accentDark }}>{p.headline}</div>}
            <div className="mt-3">
              <ContactLines cv={cv} col={col} />
            </div>
          </div>
        </header>
      ),
      columns: { main: blocks },
    }
  },
  Frame: ({ header, columns, colors }) => (
    <div className="h-full px-12 pt-12" style={{ color: colors.text }}>
      {header}
      {columns.main}
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Europass moderne : une colonne, en-tête aéré                         */
/* ------------------------------------------------------------------ */

const europassModerne: EuropassTemplateDef = {
  id: 'europass-moderne',
  name: 'Europass moderne',
  description: 'Mêmes rubriques Europass, présentées en une colonne aérée.',
  thumbnail: 'eu-moderne',
  bottomPadding: 48,
  build: (cv, col) => {
    const title = (label: string) => (
      <h2 className="mb-3 mt-6 flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.12em]" style={{ color: col.accent }}>
        {label}
        <span className="h-px flex-1" style={{ background: col.accentMuted }} />
      </h2>
    )
    const blocks: Block[] = []
    for (const s of sections(cv, col, true)) {
      blocks.push({ id: `${s.id}-title`, node: title(s.title), keepWithNext: true })
      for (const e of s.entries) {
        const labelled = (s.id === 'skills' || e.id === 'lg-grid') && e.label
        blocks.push({
          id: e.id,
          keepWithNext: e.keepWithNext,
          node: (
            <div className="mb-3">
              {labelled && <div className="mb-0.5 text-[12.5px] font-semibold" style={{ color: col.accentDark }}>{e.label}</div>}
              {e.node}
            </div>
          ),
        })
      }
    }
    const p = cv.personal
    return {
      header: (
        <header className="flex items-start gap-6 border-b-2 pb-5" style={{ borderColor: col.accent }}>
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-bold leading-tight">{[p.firstName, p.lastName].filter(has).join(' ')}</h1>
            {has(p.headline) && <div className="mt-0.5 text-[14px] font-medium" style={{ color: col.accent }}>{p.headline}</div>}
            <div className="mt-3">
              <ContactLines cv={cv} col={col} />
            </div>
          </div>
          <Photo personal={p} size={104} />
        </header>
      ),
      columns: { main: blocks },
    }
  },
  Frame: ({ header, columns, colors }) => (
    <div className="h-full px-14 pt-12" style={{ color: colors.text }}>
      {header}
      {columns.main}
    </div>
  ),
}

export const europassTemplates: Record<EuropassTemplateId, EuropassTemplateDef> = {
  europass,
  'europass-moderne': europassModerne,
}

export const europassTemplateList = Object.values(europassTemplates)
