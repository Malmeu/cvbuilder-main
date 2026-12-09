'use client'

import { useCallback } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  educationsPreset,
  experiencesPreset,
  hobbiesPreset,
  languagesPreset,
  personalDetailsPreset,
  skillsPreset,
} from '@/presets'
import PaginatedCV from '../components/cv/PaginatedCV'
import { BuilderShell, DesignPanel, Section, useCvPersistence } from '../components/cv/BuilderShell'
import {
  EducationsEditor,
  ExperiencesEditor,
  LanguagesEditor,
  PersonalForm,
  TagsEditor,
  uid,
} from '../components/cv/forms'
import { cvFonts } from '../components/cv/fonts'
import { templateList, templates } from '../components/cv/templates'
import { accentPalette } from '../components/cv/theme'
import { slugifyFileName } from '../components/cv/exportPdf'
import type { CVContent, CVSettings } from '../components/cv/types'
import { useBuilderText } from '../components/cv/builderText'

type ClassicDoc = { content: CVContent; settings: CVSettings }

const defaultSettings: CVSettings = {
  template: 'moderne',
  accent: accentPalette[0].value,
  font: 'inter',
}

const withIds = <T extends { id?: string }>(items: T[] | undefined | null): T[] =>
  (Array.isArray(items) ? items : []).map((item) => ({ ...item, id: item.id || uid() }))

const sampleContent = (): CVContent => ({
  personal: { ...personalDetailsPreset, frameShape: 'circle' },
  experiences: withIds(experiencesPreset),
  educations: withIds(educationsPreset),
  skills: withIds(skillsPreset),
  languages: withIds(languagesPreset),
  hobbies: withIds(hobbiesPreset),
})

const emptyContent = (): CVContent => ({
  personal: { fullName: '', email: '', phone: '', address: '', photoUrl: '', postSeeking: '', description: '', frameShape: 'circle' },
  experiences: [],
  educations: [],
  skills: [],
  languages: [],
  hobbies: [],
})

/** Format enregistré (compatible avec les CV créés avant la refonte). */
function toSaved({ content, settings }: ClassicDoc) {
  return {
    personalInfo: content.personal,
    experience: content.experiences,
    education: content.educations,
    skills: content.skills,
    languages: content.languages,
    hobbies: content.hobbies,
    settings,
  }
}

function fromSaved(raw: any): ClassicDoc {
  // Brouillons intermédiaires au format { content, settings }
  const data = raw?.content ? toSaved(raw as ClassicDoc) : raw
  const s = data?.settings ?? {}
  return {
    content: {
      personal: { ...emptyContent().personal, ...(data?.personalInfo ?? {}) },
      experiences: withIds(data?.experience),
      educations: withIds(data?.education),
      skills: withIds(data?.skills),
      languages: withIds(data?.languages),
      hobbies: withIds(data?.hobbies),
    },
    settings: {
      template: s.template && s.template in templates ? s.template : defaultSettings.template,
      accent: typeof s.accent === 'string' ? s.accent : defaultSettings.accent,
      font: s.font && s.font in cvFonts ? s.font : defaultSettings.font,
    },
  }
}

const initialDoc = (): ClassicDoc => ({ content: sampleContent(), settings: defaultSettings })
const docTitle = (doc: ClassicDoc) => `CV de ${doc.content.personal.fullName || 'Sans titre'}`

export default function Builder() {
  const { doc, setDoc, hydrated, draftSaved, saving, save } = useCvPersistence<ClassicDoc>({
    draftKey: 'cvdiali:cv-classique:brouillon',
    cvType: 'classic',
    builderPath: '/builder',
    initial: initialDoc,
    fromSaved,
    toSaved,
    title: docTitle,
  })
  const { content, settings } = doc
  const L = useBuilderText()

  const patch = useCallback(
    <K extends keyof CVContent>(key: K, value: CVContent[K]) =>
      setDoc((prev) => ({ ...prev, content: { ...prev.content, [key]: value } })),
    [setDoc]
  )
  const setSettings = (next: Partial<CVSettings>) =>
    setDoc((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }))

  const resetTo = (kind: 'empty' | 'sample') => {
    const message = kind === 'empty' ? L.confirmEmpty : L.confirmSample
    if (!window.confirm(message)) return
    setDoc((prev) => ({ ...prev, content: kind === 'empty' ? emptyContent() : sampleContent() }))
  }

  const template = templates[settings.template]

  return (
    <BuilderShell
      title={content.personal.fullName ? L.classicTitle(content.personal.fullName) : L.classicNew}
      fileName={slugifyFileName(content.personal.fullName)}
      draftSaved={draftSaved}
      hydrated={hydrated}
      saving={saving}
      onSave={save}
      renderPreview={(scale, onPageCountChange) => (
        <PaginatedCV content={content} settings={settings} scale={scale} onPageCountChange={onPageCountChange} />
      )}
      contentPanel={
        <div>
          <Section title={L.personal} defaultOpen>
            <PersonalForm value={content.personal} onChange={(v) => patch('personal', v)} photoUsed={template.usesPhoto} />
          </Section>
          <Section title={L.experiences} count={content.experiences.length} defaultOpen>
            <ExperiencesEditor items={content.experiences} onChange={(v) => patch('experiences', v)} />
          </Section>
          <Section title={L.educations} count={content.educations.length}>
            <EducationsEditor items={content.educations} onChange={(v) => patch('educations', v)} />
          </Section>
          <Section title={L.skills} count={content.skills.length}>
            <TagsEditor
              items={content.skills}
              onChange={(v) => patch('skills', v)}
              create={(name) => ({ id: uid(), name, level: '' })}
              placeholder={L.skillPh}
            />
          </Section>
          <Section title={L.languages} count={content.languages.length}>
            <LanguagesEditor items={content.languages} onChange={(v) => patch('languages', v)} />
          </Section>
          <Section title={L.interests} count={content.hobbies.length}>
            <TagsEditor
              items={content.hobbies}
              onChange={(v) => patch('hobbies', v)}
              create={(name) => ({ id: uid(), name })}
              placeholder={L.hobbyPh}
            />
          </Section>
          <div className="flex flex-wrap gap-2 px-6 py-6 pb-10">
            <button
              onClick={() => resetTo('empty')}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-base-content"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {L.reset}
            </button>
            <button
              onClick={() => resetTo('sample')}
              className="rounded-md px-3 py-1.5 text-xs text-base-content/60 hover:bg-base-200 hover:text-base-content"
            >
              {L.loadSample}
            </button>
          </div>
        </div>
      }
      designPanel={
        <DesignPanel
          templates={templateList.map((t) => L.template({ id: t.id, name: t.name, description: t.description, thumbnail: t.id }))}
          template={settings.template}
          onTemplate={(id) => setSettings({ template: id })}
          accent={settings.accent}
          onAccent={(accent) => setSettings({ accent })}
          font={settings.font}
          onFont={(font) => setSettings({ font })}
        />
      }
    />
  )
}
