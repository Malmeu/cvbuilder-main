import React from 'react'
import type { Education, Experience } from '@/type'
import type { Block, CVColors, CVContent, TemplateDef, TemplateId } from './types'
import {
  LevelDots,
  Photo,
  RichText,
  contactItems,
  formatPeriod,
  languageScore,
  section,
} from './parts'

const hasText = (value?: string) => Boolean(value?.trim())

const visibleExperiences = (c: CVContent) =>
  c.experiences.filter((e) => hasText(e.jobTitle) || hasText(e.companyName) || hasText(e.description))
const visibleEducations = (c: CVContent) =>
  c.educations.filter((e) => hasText(e.degree) || hasText(e.school) || hasText(e.description))
const visibleSkills = (c: CVContent) => c.skills.filter((s) => hasText(s.name))
const visibleLanguages = (c: CVContent) => c.languages.filter((l) => hasText(l.language))
const visibleHobbies = (c: CVContent) => c.hobbies.filter((h) => hasText(h.name))

/* ------------------------------------------------------------------ */
/* Moderne : colonne latérale claire, frise sur les expériences        */
/* ------------------------------------------------------------------ */

const moderne: TemplateDef = {
  id: 'moderne',
  name: 'Moderne',
  description: 'Colonne latérale avec photo, frise chronologique.',
  usesPhoto: true,
  bottomPadding: 40,
  build: (c, col) => {
    const sideTitle = (label: string) => (
      <h3
        className="mb-3 mt-7 text-[11px] font-bold uppercase tracking-[0.16em]"
        style={{ color: col.accent }}
      >
        {label}
      </h3>
    )
    const mainTitle = (label: string) => (
      <h2
        className="mb-3 mt-7 flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.14em]"
        style={{ color: col.accent }}
      >
        {label}
        <span className="h-px flex-1" style={{ background: col.accentMuted }} />
      </h2>
    )
    const entry = (
      title: string,
      org: string,
      start: string,
      end: string,
      description: string
    ) => (
      <div className="mb-4 border-l-2 pl-4" style={{ borderColor: col.accentMuted }}>
        <div className="flex items-baseline justify-between gap-4">
          <div className="text-[14px] font-semibold leading-snug">{title}</div>
          <div className="shrink-0 text-[11.5px]" style={{ color: col.muted }}>
            {formatPeriod(start, end)}
          </div>
        </div>
        {org && (
          <div className="text-[12.5px] font-medium" style={{ color: col.accent }}>
            {org}
          </div>
        )}
        <RichText text={description} className="mt-1.5 text-[12.5px] leading-relaxed" bulletColor={col.accent} />
      </div>
    )

    const contacts = contactItems(c.personal)
    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)

    const side: Block[] = [
      ...(c.personal.photoUrl
        ? [{
            id: 'photo',
            node: (
              <div className="mb-2 flex justify-center">
                <Photo personal={c.personal} size={150} border={`4px solid #fff`} />
              </div>
            ),
          }]
        : []),
      ...section('contact', sideTitle('Contact'), contacts.length
        ? [{
            id: 'contact-list',
            node: (
              <ul className="space-y-2.5 text-[12px]">
                {contacts.map(({ key, icon: Icon, value }) => (
                  <li key={key} className="flex gap-2.5">
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: col.accent }} />
                    <span className="break-words [overflow-wrap:anywhere]">{value}</span>
                  </li>
                ))}
              </ul>
            ),
          }]
        : []),
      ...section('skills', sideTitle('Compétences'), skills.length
        ? [{
            id: 'skills-list',
            node: (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s, i) => (
                  <span
                    key={i}
                    className="rounded px-2 py-1 text-[11.5px] font-medium"
                    style={{ background: '#fff', color: col.accentDark }}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            ),
          }]
        : []),
      ...section('languages', sideTitle('Langues'), languages.map((l, i) => ({
        id: `lang-${i}`,
        node: (
          <div className="mb-2.5 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">{l.language}</span>
              <LevelDots value={languageScore(l)} on={col.accent} off={col.accentMuted} />
            </div>
            {l.proficiency && (
              <div className="text-[11px]" style={{ color: col.muted }}>
                {l.proficiency}
              </div>
            )}
          </div>
        ),
      }))),
      ...section('hobbies', sideTitle('Centres d’intérêt'), hobbies.length
        ? [{
            id: 'hobbies-list',
            node: (
              <ul className="space-y-1 text-[12px]">
                {hobbies.map((h, i) => (
                  <li key={i}>{h.name}</li>
                ))}
              </ul>
            ),
          }]
        : []),
    ]

    const main: Block[] = [
      {
        id: 'identity',
        node: (
          <div className="mb-1">
            <h1 className="text-[32px] font-bold leading-tight tracking-tight">{c.personal.fullName}</h1>
            {c.personal.postSeeking && (
              <div
                className="mt-1 text-[14px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: col.accent }}
              >
                {c.personal.postSeeking}
              </div>
            )}
          </div>
        ),
      },
      ...section('profile', mainTitle('Profil'), hasText(c.personal.description)
        ? [{ id: 'profile-text', node: <RichText text={c.personal.description} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }]
        : []),
      ...section('exp', mainTitle('Expérience professionnelle'), visibleExperiences(c).map((e, i) => ({
        id: `exp-${i}`,
        node: entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description),
      }))),
      ...section('edu', mainTitle('Formation'), visibleEducations(c).map((e, i) => ({
        id: `edu-${i}`,
        node: entry(e.degree, e.school, e.startDate, e.endDate, e.description),
      }))),
    ]

    return { columns: { side, main } }
  },
  Frame: ({ columns, colors }) => (
    <div className="flex h-full" style={{ color: colors.text }}>
      <aside className="h-full shrink-0 px-7 pt-10" style={{ width: 268, background: colors.accentSoft }}>
        {columns.side}
      </aside>
      <main className="min-w-0 flex-1 px-10 pt-10">{columns.main}</main>
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Classique : une colonne, en-tête centré, sans photo (ATS)            */
/* ------------------------------------------------------------------ */

const classique: TemplateDef = {
  id: 'classique',
  name: 'Classique',
  description: 'Une colonne sobre, sans photo. Idéal pour les logiciels de tri.',
  usesPhoto: false,
  bottomPadding: 48,
  build: (c, col) => {
    const title = (label: string) => (
      <h2
        className="mb-3 mt-6 border-b pb-1.5 text-[12.5px] font-bold uppercase tracking-[0.18em]"
        style={{ color: col.accent, borderColor: col.accent }}
      >
        {label}
      </h2>
    )
    const entry = (t: string, org: string, start: string, end: string, desc: string) => (
      <div className="mb-3.5">
        <div className="flex items-baseline justify-between gap-4">
          <div className="text-[13.5px] font-semibold">{t}</div>
          <div className="shrink-0 text-[12px]" style={{ color: col.muted }}>
            {formatPeriod(start, end)}
          </div>
        </div>
        {org && <div className="text-[12.5px] italic">{org}</div>}
        <RichText text={desc} className="mt-1 text-[12.5px] leading-relaxed" />
      </div>
    )
    const inline = (values: string[]) => <p className="text-[12.5px] leading-relaxed">{values.join('  ·  ')}</p>

    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)
    const contacts = contactItems(c.personal)

    return {
      header: (
        <header className="text-center">
          <h1 className="text-[30px] font-semibold tracking-wide">{c.personal.fullName}</h1>
          {c.personal.postSeeking && (
            <div className="mt-1 text-[14px] font-medium" style={{ color: col.accent }}>
              {c.personal.postSeeking}
            </div>
          )}
          {contacts.length > 0 && (
            <div className="mt-2 text-[12px]" style={{ color: col.muted }}>
              {contacts.map((x) => x.value).join('   |   ')}
            </div>
          )}
        </header>
      ),
      columns: {
        main: [
          ...section('profile', title('Profil'), hasText(c.personal.description)
            ? [{ id: 'profile-text', node: <RichText text={c.personal.description} className="text-[12.5px] leading-relaxed" /> }]
            : []),
          ...section('exp', title('Expérience professionnelle'), visibleExperiences(c).map((e, i) => ({
            id: `exp-${i}`,
            node: entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description),
          }))),
          ...section('edu', title('Formation'), visibleEducations(c).map((e, i) => ({
            id: `edu-${i}`,
            node: entry(e.degree, e.school, e.startDate, e.endDate, e.description),
          }))),
          ...section('skills', title('Compétences'), skills.length
            ? [{ id: 'skills-list', node: inline(skills.map((s) => s.name)) }]
            : []),
          ...section('languages', title('Langues'), languages.length
            ? [{
                id: 'lang-list',
                node: inline(languages.map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))),
              }]
            : []),
          ...section('hobbies', title('Centres d’intérêt'), hobbies.length
            ? [{ id: 'hobbies-list', node: inline(hobbies.map((h) => h.name)) }]
            : []),
        ],
      },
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
/* Élégant : bandeau de couleur, deux colonnes                         */
/* ------------------------------------------------------------------ */

const elegant: TemplateDef = {
  id: 'elegant',
  name: 'Élégant',
  description: 'Bandeau de couleur en tête, deux colonnes aérées.',
  usesPhoto: true,
  bottomPadding: 40,
  build: (c, col) => {
    const mainTitle = (label: string) => (
      <h2 className="mb-3 mt-6 text-[15px] font-semibold" style={{ color: col.accent }}>
        {label}
        <span className="mt-1.5 block h-[3px] w-8 rounded" style={{ background: col.accent }} />
      </h2>
    )
    const sideTitle = (label: string) => (
      <h3 className="mb-2.5 mt-6 text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: col.accent }}>
        {label}
      </h3>
    )
    const entry = (t: string, org: string, start: string, end: string, desc: string) => (
      <div className="mb-4">
        <div className="text-[14px] font-semibold">{t}</div>
        <div className="text-[12px]" style={{ color: col.muted }}>
          {[org, formatPeriod(start, end)].filter(Boolean).join('  ·  ')}
        </div>
        <RichText text={desc} className="mt-1.5 text-[12.5px] leading-relaxed" bulletColor={col.accent} />
      </div>
    )
    const contacts = contactItems(c.personal)
    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)

    return {
      header: (
        <header className="flex items-center gap-7 px-10 py-9 text-white" style={{ background: col.accent }}>
          <Photo personal={c.personal} size={112} border="3px solid rgba(255,255,255,0.85)" />
          <div className="min-w-0">
            <h1 className="text-[30px] font-semibold leading-tight">{c.personal.fullName}</h1>
            {c.personal.postSeeking && (
              <div className="mt-1 text-[14px] uppercase tracking-[0.14em] opacity-85">{c.personal.postSeeking}</div>
            )}
            {contacts.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] opacity-90">
                {contacts.map(({ key, icon: Icon, value }) => (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {value}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>
      ),
      columns: {
        main: [
          ...section('profile', mainTitle('Profil'), hasText(c.personal.description)
            ? [{ id: 'profile-text', node: <RichText text={c.personal.description} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }]
            : []),
          ...section('exp', mainTitle('Expérience'), visibleExperiences(c).map((e, i) => ({
            id: `exp-${i}`,
            node: entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description),
          }))),
          ...section('edu', mainTitle('Formation'), visibleEducations(c).map((e, i) => ({
            id: `edu-${i}`,
            node: entry(e.degree, e.school, e.startDate, e.endDate, e.description),
          }))),
        ],
        side: [
          ...section('skills', sideTitle('Compétences'), skills.length
            ? [{
                id: 'skills-list',
                node: (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s, i) => (
                      <span key={i} className="rounded-full px-2.5 py-1 text-[11.5px]" style={{ background: col.accentSoft, color: col.accentDark }}>
                        {s.name}
                      </span>
                    ))}
                  </div>
                ),
              }]
            : []),
          ...section('languages', sideTitle('Langues'), languages.map((l, i) => ({
            id: `lang-${i}`,
            node: (
              <div className="mb-2 flex items-center justify-between gap-2 text-[12px]">
                <span>
                  <span className="font-semibold">{l.language}</span>
                  {l.proficiency && <span style={{ color: col.muted }}> · {l.proficiency}</span>}
                </span>
                <LevelDots value={languageScore(l)} on={col.accent} off={col.accentSoft} />
              </div>
            ),
          }))),
          ...section('hobbies', sideTitle('Centres d’intérêt'), hobbies.length
            ? [{
                id: 'hobbies-list',
                node: (
                  <ul className="space-y-1 text-[12px]">
                    {hobbies.map((h, i) => (
                      <li key={i}>{h.name}</li>
                    ))}
                  </ul>
                ),
              }]
            : []),
        ],
      },
    }
  },
  Frame: ({ pageIndex, header, columns, colors }) => (
    <div className="flex h-full flex-col" style={{ color: colors.text }}>
      {header}
      {pageIndex > 0 && <div style={{ height: 8, background: colors.accent }} />}
      <div className="flex flex-1">
        <main className="min-w-0 flex-1 px-10 pt-4">{columns.main}</main>
        <aside className="shrink-0 border-l px-7 pt-4" style={{ width: 250, borderColor: colors.border }}>
          {columns.side}
        </aside>
      </div>
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Minimal : intitulés en marge, beaucoup de blanc                      */
/* ------------------------------------------------------------------ */

const minimal: TemplateDef = {
  id: 'minimal',
  name: 'Minimal',
  description: 'Intitulés en marge, typographie légère, très épuré.',
  usesPhoto: false,
  bottomPadding: 56,
  build: (c, col) => {
    const row = (id: string, label: string | null, first: boolean, content: React.ReactNode): Block => ({
      id,
      node: (
        <div className={`grid grid-cols-[128px_1fr] gap-6 ${first ? 'mt-7' : 'mt-4'}`}>
          <div className="pt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: col.accent }}>
            {label}
          </div>
          <div>{content}</div>
        </div>
      ),
    })
    const entry = (t: string, org: string, start: string, end: string, desc: string) => (
      <>
        <div className="flex items-baseline justify-between gap-4">
          <div className="text-[13.5px] font-semibold">{t}</div>
          <div className="shrink-0 text-[11.5px]" style={{ color: col.muted }}>
            {formatPeriod(start, end)}
          </div>
        </div>
        {org && <div className="text-[12.5px]" style={{ color: col.muted }}>{org}</div>}
        <RichText text={desc} className="mt-1.5 text-[12.5px] leading-relaxed" />
      </>
    )
    const group = <T,>(prefix: string, label: string, items: T[], render: (item: T) => React.ReactNode) =>
      items.map((item, i) => row(`${prefix}-${i}`, i === 0 ? label : null, i === 0, render(item)))

    const contacts = contactItems(c.personal)
    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)

    return {
      header: (
        <header>
          <h1 className="text-[38px] font-light leading-none tracking-tight">{c.personal.fullName}</h1>
          {c.personal.postSeeking && (
            <div className="mt-3 text-[13px] uppercase tracking-[0.2em]" style={{ color: col.accent }}>
              {c.personal.postSeeking}
            </div>
          )}
          {contacts.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[12px]" style={{ color: col.muted }}>
              {contacts.map((x) => (
                <span key={x.key}>{x.value}</span>
              ))}
            </div>
          )}
          <div className="mt-7 h-px" style={{ background: col.border }} />
        </header>
      ),
      columns: {
        main: [
          ...(hasText(c.personal.description)
            ? [row('profile', 'Profil', true, <RichText text={c.personal.description} className="text-[12.5px] leading-relaxed" />)]
            : []),
          ...group('exp', 'Expérience', visibleExperiences(c), (e: Experience) =>
            entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description)
          ),
          ...group('edu', 'Formation', visibleEducations(c), (e: Education) =>
            entry(e.degree, e.school, e.startDate, e.endDate, e.description)
          ),
          ...(skills.length
            ? [row('skills', 'Compétences', true, <p className="text-[12.5px] leading-relaxed">{skills.map((s) => s.name).join(', ')}</p>)]
            : []),
          ...(languages.length
            ? [row('languages', 'Langues', true, (
                <div className="space-y-0.5 text-[12.5px]">
                  {languages.map((l, i) => (
                    <div key={i}>
                      {l.language}
                      {l.proficiency && <span style={{ color: col.muted }}> — {l.proficiency}</span>}
                    </div>
                  ))}
                </div>
              ))]
            : []),
          ...(hobbies.length
            ? [row('hobbies', 'Intérêts', true, <p className="text-[12.5px]">{hobbies.map((h) => h.name).join(', ')}</p>)]
            : []),
        ],
      },
    }
  },
  Frame: ({ header, columns, colors }) => (
    <div className="h-full px-16 pt-16" style={{ color: colors.text }}>
      {header}
      {columns.main}
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Exécutif : colonne foncée, nom imposant                              */
/* ------------------------------------------------------------------ */

const executif: TemplateDef = {
  id: 'executif',
  name: 'Exécutif',
  description: 'Colonne foncée et nom imposant, pour les profils confirmés.',
  usesPhoto: true,
  bottomPadding: 44,
  build: (c, col) => {
    const sideTitle = (label: string) => (
      <h3 className="mb-3 mt-8 border-b border-white/15 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
        {label}
      </h3>
    )
    const mainTitle = (label: string) => (
      <h2 className="mb-3.5 mt-7 flex items-center gap-2.5 text-[14px] font-bold uppercase tracking-[0.12em]">
        <span className="h-2.5 w-2.5" style={{ background: col.accent }} />
        {label}
      </h2>
    )
    const entry = (t: string, org: string, start: string, end: string, desc: string) => (
      <div className="mb-4">
        <div className="text-[14px] font-semibold">{t}</div>
        <div className="mt-0.5 flex justify-between gap-4 text-[12px]">
          <span className="font-medium" style={{ color: col.accent }}>{org}</span>
          <span style={{ color: col.muted }}>{formatPeriod(start, end)}</span>
        </div>
        <RichText text={desc} className="mt-1.5 text-[12.5px] leading-relaxed" bulletColor={col.accent} />
      </div>
    )
    const contacts = contactItems(c.personal)
    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)

    return {
      columns: {
        side: [
          ...(c.personal.photoUrl
            ? [{ id: 'photo', node: <Photo personal={c.personal} size={150} border="3px solid rgba(255,255,255,0.2)" /> }]
            : []),
          ...section('contact', sideTitle('Contact'), contacts.length
            ? [{
                id: 'contact-list',
                node: (
                  <ul className="space-y-2.5 text-[12px] text-white/85">
                    {contacts.map(({ key, icon: Icon, value }) => (
                      <li key={key} className="flex gap-2.5">
                        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/60" />
                        <span className="[overflow-wrap:anywhere]">{value}</span>
                      </li>
                    ))}
                  </ul>
                ),
              }]
            : []),
          ...section('skills', sideTitle('Compétences'), skills.length
            ? [{
                id: 'skills-list',
                node: (
                  <ul className="space-y-1.5 text-[12px] text-white/90">
                    {skills.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-white/60" />
                        {s.name}
                      </li>
                    ))}
                  </ul>
                ),
              }]
            : []),
          ...section('languages', sideTitle('Langues'), languages.map((l, i) => ({
            id: `lang-${i}`,
            node: (
              <div className="mb-2.5 text-[12px] text-white/90">
                <div className="mb-1">{l.language}</div>
                <LevelDots value={languageScore(l)} on="#ffffff" off="rgba(255,255,255,0.22)" />
              </div>
            ),
          }))),
          ...section('hobbies', sideTitle('Intérêts'), hobbies.length
            ? [{
                id: 'hobbies-list',
                node: <p className="text-[12px] leading-relaxed text-white/85">{hobbies.map((h) => h.name).join(', ')}</p>,
              }]
            : []),
        ],
        main: [
          {
            id: 'identity',
            node: (
              <div>
                <h1 className="text-[36px] font-bold uppercase leading-[1.05] tracking-tight">{c.personal.fullName}</h1>
                {c.personal.postSeeking && (
                  <div className="mt-2 text-[13px] font-semibold uppercase tracking-[0.22em]" style={{ color: col.accent }}>
                    {c.personal.postSeeking}
                  </div>
                )}
                <div className="mt-5 h-[3px] w-12" style={{ background: col.accent }} />
              </div>
            ),
          },
          ...section('profile', mainTitle('Profil'), hasText(c.personal.description)
            ? [{ id: 'profile-text', node: <RichText text={c.personal.description} className="text-[12.5px] leading-relaxed" bulletColor={col.accent} /> }]
            : []),
          ...section('exp', mainTitle('Expérience'), visibleExperiences(c).map((e, i) => ({
            id: `exp-${i}`,
            node: entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description),
          }))),
          ...section('edu', mainTitle('Formation'), visibleEducations(c).map((e, i) => ({
            id: `edu-${i}`,
            node: entry(e.degree, e.school, e.startDate, e.endDate, e.description),
          }))),
        ],
      },
    }
  },
  Frame: ({ columns, colors }) => (
    <div className="flex h-full" style={{ color: colors.text }}>
      <aside className="h-full shrink-0 px-7 pt-11 text-white" style={{ width: 256, background: colors.accentDark }}>
        {columns.side}
      </aside>
      <main className="min-w-0 flex-1 px-11 pt-11">{columns.main}</main>
    </div>
  ),
}

/* ------------------------------------------------------------------ */
/* Compact : dense, pour les parcours longs                             */
/* ------------------------------------------------------------------ */

const compact: TemplateDef = {
  id: 'compact',
  name: 'Compact',
  description: 'Dense et structuré, pour les parcours riches.',
  usesPhoto: false,
  bottomPadding: 40,
  build: (c, col) => {
    const title = (label: string) => (
      <h2 className="mb-2 mt-5 text-[11.5px] font-bold uppercase tracking-[0.16em]" style={{ color: col.accent }}>
        {label}
      </h2>
    )
    const entry = (t: string, org: string, start: string, end: string, desc: string) => (
      <div className="mb-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-[13px] font-semibold">
            {t}
            {org && <span className="font-normal" style={{ color: col.muted }}> — {org}</span>}
          </div>
          <div className="shrink-0 text-[11px]" style={{ color: col.muted }}>
            {formatPeriod(start, end)}
          </div>
        </div>
        <RichText text={desc} className="mt-0.5 text-[12px] leading-[1.5]" bulletColor={col.accent} />
      </div>
    )
    const contacts = contactItems(c.personal)
    const skills = visibleSkills(c)
    const languages = visibleLanguages(c)
    const hobbies = visibleHobbies(c)

    return {
      header: (
        <header className="flex items-end justify-between gap-6 border-b-2 px-12 pb-5 pt-11" style={{ borderColor: col.accent }}>
          <div>
            <h1 className="text-[28px] font-bold leading-tight">{c.personal.fullName}</h1>
            {c.personal.postSeeking && (
              <div className="text-[14px] font-medium" style={{ color: col.accent }}>{c.personal.postSeeking}</div>
            )}
          </div>
          <div className="space-y-0.5 text-right text-[11.5px]" style={{ color: col.muted }}>
            {contacts.map((x) => (
              <div key={x.key}>{x.value}</div>
            ))}
          </div>
        </header>
      ),
      columns: {
        main: [
          ...section('profile', title('Profil'), hasText(c.personal.description)
            ? [{ id: 'profile-text', node: <RichText text={c.personal.description} className="text-[12px] leading-[1.55]" bulletColor={col.accent} /> }]
            : []),
          ...section('exp', title('Expérience'), visibleExperiences(c).map((e, i) => ({
            id: `exp-${i}`,
            node: entry(e.jobTitle, e.companyName, e.startDate, e.endDate, e.description),
          }))),
          ...section('edu', title('Formation'), visibleEducations(c).map((e, i) => ({
            id: `edu-${i}`,
            node: entry(e.degree, e.school, e.startDate, e.endDate, e.description),
          }))),
        ],
        side: [
          ...section('skills', title('Compétences'), skills.length
            ? [{
                id: 'skills-list',
                node: (
                  <div className="flex flex-wrap gap-1">
                    {skills.map((s, i) => (
                      <span key={i} className="rounded border px-1.5 py-0.5 text-[11px]" style={{ borderColor: col.accentMuted }}>
                        {s.name}
                      </span>
                    ))}
                  </div>
                ),
              }]
            : []),
          ...section('languages', title('Langues'), languages.length
            ? [{
                id: 'lang-list',
                node: (
                  <div className="space-y-1 text-[12px]">
                    {languages.map((l, i) => (
                      <div key={i} className="flex justify-between gap-2">
                        <span>{l.language}</span>
                        <span style={{ color: col.muted }}>{l.proficiency}</span>
                      </div>
                    ))}
                  </div>
                ),
              }]
            : []),
          ...section('hobbies', title('Intérêts'), hobbies.length
            ? [{ id: 'hobbies-list', node: <p className="text-[12px] leading-relaxed">{hobbies.map((h) => h.name).join(', ')}</p> }]
            : []),
        ],
      },
    }
  },
  Frame: ({ pageIndex, header, columns, colors }) => (
    <div className="flex h-full flex-col" style={{ color: colors.text }}>
      {header}
      <div className={`flex flex-1 gap-8 px-12 ${pageIndex === 0 ? 'pt-1' : 'pt-9'}`}>
        <main className="min-w-0 flex-1">{columns.main}</main>
        <aside className="shrink-0" style={{ width: 200 }}>{columns.side}</aside>
      </div>
    </div>
  ),
}

export const templates: Record<TemplateId, TemplateDef> = {
  moderne,
  classique,
  elegant,
  minimal,
  executif,
  compact,
}

export const templateList = Object.values(templates)

export type { CVColors }
