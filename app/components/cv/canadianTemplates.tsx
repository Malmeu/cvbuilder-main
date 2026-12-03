import React from 'react'
import { Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import type { CanadianCV, CanadianEducation, CanadianExperience } from '@/app/types/canadian-cv'
import type { Block, CVColors, PageFrameProps, TemplateLayout } from './types'
import type { ThumbnailId } from './TemplateThumbnail'
import { section } from './parts'

export type CanadianTemplateId = 'standard' | 'bicolonne' | 'chronologique'

export type CanadianTemplateDef = {
  id: CanadianTemplateId
  name: string
  description: string
  thumbnail: ThumbnailId
  bottomPadding: number
  build: (cv: CanadianCV, colors: CVColors) => TemplateLayout
  Frame: (props: PageFrameProps) => JSX.Element
}

export const canadianLabels = {
  fr: {
    summary: 'Profil',
    experience: 'Expérience professionnelle',
    education: 'Formation',
    skills: 'Compétences',
    interests: 'Centres d’intérêt',
    references: 'Références',
    present: 'Aujourd’hui',
    months: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  },
  en: {
    summary: 'Summary',
    experience: 'Professional Experience',
    education: 'Education',
    skills: 'Skills',
    interests: 'Interests',
    references: 'References',
    present: 'Present',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
}

const has = (v?: string) => Boolean(v?.trim())

function month(value: string, lang: 'fr' | 'en') {
  const m = /^(\d{4})-(\d{2})/.exec(value ?? '')
  if (!m) return value ?? ''
  return `${canadianLabels[lang].months[Number(m[2]) - 1] ?? ''} ${m[1]}`.trim()
}

export function experiencePeriod(e: CanadianExperience, lang: 'fr' | 'en') {
  const start = month(e.startDate, lang)
  const end = e.current ? canadianLabels[lang].present : month(e.endDate, lang)
  return start && end ? `${start} – ${end}` : start || end
}

export function educationPeriod(e: CanadianEducation) {
  const s = e.startYear?.toString().trim()
  const n = e.endYear?.toString().trim()
  return s && n ? `${s} – ${n}` : s || n || ''
}

const fullName = (cv: CanadianCV) =>
  [cv.personalDetails.firstName, cv.personalDetails.lastName].filter(has).join(' ')

const linkedInLabel = (url?: string) =>
  (url ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

function contacts(cv: CanadianCV) {
  const p = cv.personalDetails
  return [
    { key: 'email', icon: Mail, value: p.email },
    { key: 'phone', icon: Phone, value: p.phone },
    { key: 'address', icon: MapPin, value: p.address },
    { key: 'linkedin', icon: Linkedin, value: linkedInLabel(p.linkedIn) },
  ].filter((c) => has(c.value))
}

const visibleExperiences = (cv: CanadianCV) =>
  cv.experiences.filter((e) => has(e.position) || has(e.company) || e.achievements.some(has))
const visibleEducation = (cv: CanadianCV) => cv.education.filter((e) => has(e.diploma) || has(e.institution))
const visibleSkills = (cv: CanadianCV) =>
  cv.skills
    .map((s) => ({ ...s, skills: s.skills.filter(has) }))
    .filter((s) => s.skills.length > 0)
const visibleInterests = (cv: CanadianCV) => cv.interests.filter((i) => has(i.name))

function Bullets({ items, color, className = '' }: { items: string[]; color: string; className?: string }) {
  const list = items.filter(has)
  if (!list.length) return null
  return (
    <ul className={`space-y-0.5 ${className}`}>
      {list.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-[0.6em] h-[4px] w-[4px] shrink-0 rounded-full" style={{ background: color }} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

const Paragraphs = ({ text, className }: { text: string; className?: string }) => (
  <div className={className}>
    {text.split(/\r?\n/).filter(has).map((line, i) => (
      <p key={i} className={i ? 'mt-1' : ''}>{line}</p>
    ))}
  </div>
)

/* Blocs communs à tous les modèles canadiens ------------------------- */

function commonSections(
  cv: CanadianCV,
  col: CVColors,
  title: (label: string) => React.ReactNode,
  opts: { includeSide: boolean; experience: (e: CanadianExperience) => React.ReactNode; education: (e: CanadianEducation) => React.ReactNode }
) {
  const l = canadianLabels[cv.language]
  const main: Block[] = [
    ...section('summary', title(l.summary), has(cv.personalDetails.summary)
      ? [{ id: 'summary-text', node: <Paragraphs text={cv.personalDetails.summary} className="text-[12.5px] leading-relaxed" /> }]
      : []),
    ...section('exp', title(l.experience), visibleExperiences(cv).map((e, i) => ({ id: `exp-${i}`, node: opts.experience(e) }))),
    ...section('edu', title(l.education), visibleEducation(cv).map((e, i) => ({ id: `edu-${i}`, node: opts.education(e) }))),
  ]
  const side: Block[] = [
    ...section('skills', title(l.skills), visibleSkills(cv).map((s, i) => ({
      id: `skills-${i}`,
      node: (
        <div className="mb-2.5 text-[12.5px] leading-relaxed">
          {has(s.category) && (
            <span className="font-semibold">
              {s.category}
              {cv.language === 'fr' ? ' : ' : ': '}
            </span>
          )}
          {s.skills.join(', ')}
        </div>
      ),
    }))),
    ...section('interests', title(l.interests), visibleInterests(cv).length
      ? [{
          id: 'interests-list',
          node: (
            <ul className="space-y-1 text-[12.5px]">
              {visibleInterests(cv).map((it, i) => (
                <li key={i}>
                  {it.name}
                  {has(it.description) && <span style={{ color: col.muted }}> — {it.description}</span>}
                </li>
              ))}
            </ul>
          ),
        }]
      : []),
    ...section('refs', title(l.references), cv.references?.available && has(cv.references.text)
      ? [{ id: 'refs-text', node: <p className="text-[12.5px] italic" style={{ color: col.muted }}>{cv.references.text}</p> }]
      : []),
  ]
  const columns: Record<string, Block[]> = opts.includeSide ? { main: [...main, ...side] } : { main, side }
  return columns
}

/* ------------------------------------------------------------------ */
/* Standard : une colonne, lisible par les ATS                          */
/* ------------------------------------------------------------------ */

const standard: CanadianTemplateDef = {
  id: 'standard',
  name: 'Standard',
  description: 'Une colonne, le format le plus attendu par les recruteurs canadiens.',
  thumbnail: 'classique',
  bottomPadding: 48,
  build: (cv, col) => {
    const title = (label: string) => (
      <h2 className="mb-2.5 mt-6 border-b pb-1 text-[12.5px] font-bold uppercase tracking-[0.14em]" style={{ color: col.accent, borderColor: col.border }}>
        {label}
      </h2>
    )
    const { main } = commonSections(cv, col, title, {
      includeSide: true,
      experience: (e) => (
        <div className="mb-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-[13.5px] font-semibold">{e.position}</div>
            <div className="shrink-0 text-[12px]" style={{ color: col.muted }}>{experiencePeriod(e, cv.language)}</div>
          </div>
          <div className="text-[12.5px]">
            <span className="font-medium">{e.company}</span>
            {has(e.address) && <span style={{ color: col.muted }}>, {e.address}</span>}
          </div>
          <Bullets items={e.achievements} color={col.accent} className="mt-1 text-[12.5px] leading-relaxed" />
        </div>
      ),
      education: (e) => (
        <div className="mb-3">
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-[13.5px] font-semibold">{e.diploma}</div>
            <div className="shrink-0 text-[12px]" style={{ color: col.muted }}>{educationPeriod(e)}</div>
          </div>
          <div className="text-[12.5px]">
            {e.institution}
            {has(e.address) && <span style={{ color: col.muted }}>, {e.address}</span>}
          </div>
          {has(e.equivalence) && <div className="mt-0.5 text-[12px] italic" style={{ color: col.muted }}>{e.equivalence}</div>}
        </div>
      ),
    })
    return {
      header: (
        <header>
          <h1 className="text-[28px] font-bold leading-tight">{fullName(cv)}</h1>
          {has(cv.personalDetails.currentPosition) && (
            <div className="mt-0.5 text-[14px] font-medium" style={{ color: col.accent }}>{cv.personalDetails.currentPosition}</div>
          )}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px]" style={{ color: col.muted }}>
            {contacts(cv).map((c) => <span key={c.key}>{c.value}</span>)}
          </div>
          <div className="mt-4 h-[2px]" style={{ background: col.accent }} />
        </header>
      ),
      columns: { main },
    }
  },
  Frame: ({ header, columns, colors }) => (
    <div className="h-full px-16 pt-14" style={{ color: colors.text }}>
      {header}
      {columns.main}
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Deux colonnes : bandeau, compétences à droite                        */
/* ------------------------------------------------------------------ */

const bicolonne: CanadianTemplateDef = {
  id: 'bicolonne',
  name: 'Deux colonnes',
  description: 'Bandeau en tête, compétences et intérêts dans une colonne dédiée.',
  thumbnail: 'ca-bicolonne',
  bottomPadding: 40,
  build: (cv, col) => {
    const title = (label: string) => (
      <h2 className="mb-2.5 mt-6 text-[12.5px] font-bold uppercase tracking-[0.14em]" style={{ color: col.accent }}>
        {label}
      </h2>
    )
    const columns = commonSections(cv, col, title, {
      includeSide: false,
      experience: (e) => (
        <div className="mb-4">
          <div className="text-[14px] font-semibold">{e.position}</div>
          <div className="text-[12px]" style={{ color: col.muted }}>
            {[e.company, e.address, experiencePeriod(e, cv.language)].filter(has).join('  ·  ')}
          </div>
          <Bullets items={e.achievements} color={col.accent} className="mt-1.5 text-[12.5px] leading-relaxed" />
        </div>
      ),
      education: (e) => (
        <div className="mb-3">
          <div className="text-[13.5px] font-semibold">{e.diploma}</div>
          <div className="text-[12px]" style={{ color: col.muted }}>
            {[e.institution, e.address, educationPeriod(e)].filter(has).join('  ·  ')}
          </div>
          {has(e.equivalence) && <div className="mt-0.5 text-[12px] italic" style={{ color: col.muted }}>{e.equivalence}</div>}
        </div>
      ),
    })
    return {
      header: (
        <header className="px-11 py-8 text-white" style={{ background: col.accent }}>
          <h1 className="text-[28px] font-semibold leading-tight">{fullName(cv)}</h1>
          {has(cv.personalDetails.currentPosition) && (
            <div className="mt-1 text-[13px] uppercase tracking-[0.14em] opacity-85">{cv.personalDetails.currentPosition}</div>
          )}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] opacity-90">
            {contacts(cv).map(({ key, icon: Icon, value }) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5" />
                {value}
              </span>
            ))}
          </div>
        </header>
      ),
      columns,
    }
  },
  Frame: ({ pageIndex, header, columns, colors }) => (
    <div className="flex h-full flex-col" style={{ color: colors.text }}>
      {header}
      {pageIndex > 0 && <div style={{ height: 8, background: colors.accent }} />}
      <div className="flex flex-1">
        <main className="min-w-0 flex-1 px-11 pt-3">{columns.main}</main>
        <aside className="shrink-0 px-7 pt-3" style={{ width: 240, background: colors.accentSoft }}>
          {columns.side}
        </aside>
      </div>
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Chronologique : dates dans la marge                                  */
/* ------------------------------------------------------------------ */

const chronologique: CanadianTemplateDef = {
  id: 'chronologique',
  name: 'Chronologique',
  description: 'Dates en marge pour lire le parcours d’un coup d’œil.',
  thumbnail: 'minimal',
  bottomPadding: 52,
  build: (cv, col) => {
    const title = (label: string) => (
      <h2 className="mb-3 mt-7 flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.14em]">
        <span className="h-[3px] w-6" style={{ background: col.accent }} />
        {label}
      </h2>
    )
    const row = (date: string, body: React.ReactNode) => (
      <div className="mb-3.5 grid grid-cols-[118px_1fr] gap-5">
        <div className="pt-0.5 text-[11.5px] leading-snug" style={{ color: col.muted }}>{date}</div>
        <div>{body}</div>
      </div>
    )
    const { main } = commonSections(cv, col, title, {
      includeSide: true,
      experience: (e) =>
        row(experiencePeriod(e, cv.language), (
          <>
            <div className="text-[13.5px] font-semibold">{e.position}</div>
            <div className="text-[12.5px]" style={{ color: col.accent }}>
              {[e.company, e.address].filter(has).join(', ')}
            </div>
            <Bullets items={e.achievements} color={col.accent} className="mt-1 text-[12.5px] leading-relaxed" />
          </>
        )),
      education: (e) =>
        row(educationPeriod(e), (
          <>
            <div className="text-[13.5px] font-semibold">{e.diploma}</div>
            <div className="text-[12.5px]" style={{ color: col.accent }}>
              {[e.institution, e.address].filter(has).join(', ')}
            </div>
            {has(e.equivalence) && <div className="mt-0.5 text-[12px] italic" style={{ color: col.muted }}>{e.equivalence}</div>}
          </>
        )),
    })
    return {
      header: (
        <header className="border-l-4 pl-5" style={{ borderColor: col.accent }}>
          <h1 className="text-[32px] font-bold leading-none tracking-tight">{fullName(cv)}</h1>
          {has(cv.personalDetails.currentPosition) && (
            <div className="mt-2 text-[13px] font-semibold uppercase tracking-[0.18em]" style={{ color: col.accent }}>
              {cv.personalDetails.currentPosition}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px]" style={{ color: col.muted }}>
            {contacts(cv).map(({ key, icon: Icon, value }) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5" style={{ color: col.accent }} />
                {value}
              </span>
            ))}
          </div>
        </header>
      ),
      columns: { main },
    }
  },
  Frame: ({ header, columns, colors }) => (
    <div className="h-full px-14 pt-14" style={{ color: colors.text }}>
      {header}
      {columns.main}
    </div>
  ),
}

export const canadianTemplates: Record<CanadianTemplateId, CanadianTemplateDef> = {
  standard,
  bicolonne,
  chronologique,
}

export const canadianTemplateList = Object.values(canadianTemplates)
