'use client'

/**
 * Lettre de motivation générée sur le site, sans API : formulaire guidé,
 * lettre modifiable, nouvelle version d'un clic, relecture et export PDF.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, Download, FileText, Lightbulb, RefreshCcw, Sparkles, X } from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'
import {
  generateLetter,
  genderize,
  guessSector,
  qualityOptions,
  reviewLetter,
  sectors,
  type Experience,
  type LetterInput,
  type LetterType,
  type SectorId,
} from './letterEngine'
import { ScoreRing, ui } from '../shared'

const ease = [0.22, 1, 0.36, 1] as const
const STORAGE_KEY = 'cvdiali-lettre-motivation'

const initial: LetterInput = {
  lang: 'fr',
  type: 'offre',
  tone: 'classique',
  gender: 'f',
  experience: 'debutant',
  sector: 'informatique',
  fullName: '',
  email: '',
  phone: '',
  city: '',
  company: '',
  recipient: '',
  position: '',
  diploma: '',
  lastJob: '',
  achievement: '',
  skills: '',
  qualities: [],
  whyCompany: '',
}

export default function CoverLetterTool() {
  const tr = useTr()
  const [input, setInput] = useState<LetterInput>(initial)
  const [seed, setSeed] = useState(0)
  const [letter, setLetter] = useState('')
  const [copied, setCopied] = useState(false)
  const sectorTouched = useRef(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setInput({ ...initial, ...JSON.parse(saved) })
    } catch {}
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(input))
    } catch {}
  }, [input])

  const set = <K extends keyof LetterInput>(key: K, value: LetterInput[K]) => setInput((i) => ({ ...i, [key]: value }))
  const ready = input.fullName.trim() && input.position.trim() && input.company.trim()

  const generate = (nextSeed = seed) => {
    setLetter(generateLetter(input, nextSeed))
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setTimeout(() => document.getElementById('lettre-resultat')?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }
  const another = () => {
    const s = seed + 1
    setSeed(s)
    generate(s)
  }

  const review = useMemo(() => (letter ? reviewLetter(letter, input) : null), [letter, input])

  const copy = async () => {
    await navigator.clipboard.writeText(letter)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  const downloadPdf = async () => {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    const lines = doc.splitTextToSize(letter, 170) as string[]
    let y = 22
    for (const line of lines) {
      if (y > 280) {
        doc.addPage()
        y = 22
      }
      doc.text(line, 20, y)
      y += 5.6
    }
    const name = (input.fullName || 'lettre').toLowerCase().replace(/[^a-z0-9]+/gi, '-')
    doc.save(`lettre-motivation-${name}.pdf`)
  }

  const s = sectors[input.sector][input.lang]
  const types: { id: LetterType; label: string }[] = [
    { id: 'offre', label: tr('Réponse à une offre') },
    { id: 'spontanee', label: tr('Candidature spontanée') },
    { id: 'stage', label: tr('Stage ou alternance') },
    { id: 'etudes', label: tr('Admission en études') },
  ]
  const experiences: { id: Experience; label: string }[] = [
    { id: 'debutant', label: tr('Débutant / jeune diplômé') },
    { id: 'junior', label: tr('1 à 3 ans') },
    { id: 'confirme', label: tr('3 à 7 ans') },
    { id: 'senior', label: tr('Plus de 7 ans') },
  ]

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Formulaire */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className={ui.card}>
        <div className="space-y-6">
          <Section title={tr('Type de lettre')}>
            <div className="grid grid-cols-2 gap-2">
              {types.map((t) => (
                <Choice key={t.id} active={input.type === t.id} onClick={() => set('type', t.id)}>
                  {t.label}
                </Choice>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Choice active={input.lang === 'fr'} onClick={() => set('lang', 'fr')} small>
                {tr('Lettre en français')}
              </Choice>
              <Choice active={input.lang === 'en'} onClick={() => set('lang', 'en')} small>
                {tr('Lettre en anglais')}
              </Choice>
              <Choice active={input.tone === 'classique'} onClick={() => set('tone', 'classique')} small>
                {tr('Ton classique')}
              </Choice>
              <Choice active={input.tone === 'dynamique'} onClick={() => set('tone', 'dynamique')} small>
                {tr('Ton dynamique')}
              </Choice>
              {input.lang === 'fr' && (
                <>
                  <Choice active={input.gender === 'f'} onClick={() => set('gender', 'f')} small>
                    {tr('Accords au féminin')}
                  </Choice>
                  <Choice active={input.gender === 'm'} onClick={() => set('gender', 'm')} small>
                    {tr('Accords au masculin')}
                  </Choice>
                </>
              )}
            </div>
          </Section>

          {input.lang === 'en' && (
            <p className="rounded-lg bg-primary/5 px-4 py-2.5 text-sm text-base-content/70">{tr('Lettre en anglais : remplissez les champs libres (diplôme, expérience, réalisation) en anglais.')}</p>
          )}

          <Section title={tr('Vous')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={tr('Nom complet') + ' *'} value={input.fullName} onChange={(v) => set('fullName', v)} placeholder="Amina Benali" />
              <Field label={tr('Ville')} value={input.city} onChange={(v) => set('city', v)} placeholder="Alger" />
              <Field label={tr('E-mail')} value={input.email} onChange={(v) => set('email', v)} placeholder="amina@email.com" />
              <Field label={tr('Téléphone')} value={input.phone} onChange={(v) => set('phone', v)} placeholder="+213 …" />
            </div>
          </Section>

          <Section title={input.type === 'etudes' ? tr('La formation') : tr('Le poste')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label={(input.type === 'etudes' ? tr('Formation visée') : tr('Intitulé du poste')) + ' *'}
                value={input.position}
                onChange={(v) => {
                  set('position', v)
                  const guess = guessSector(v)
                  if (guess && !sectorTouched.current) set('sector', guess)
                }}
                placeholder={input.type === 'etudes' ? 'Master Informatique' : 'Développeur web'}
              />
              <Field
                label={(input.type === 'etudes' ? tr('Établissement') : tr('Entreprise')) + ' *'}
                value={input.company}
                onChange={(v) => set('company', v)}
                placeholder={input.type === 'etudes' ? 'Université de Lyon' : 'Société Générale'}
              />
              <label className="sm:col-span-2">
                <span className={ui.label}>{tr('Secteur')}</span>
                <select className={ui.input} value={input.sector} onChange={(e) => {
                    sectorTouched.current = true
                    set('sector', e.target.value as SectorId)
                  }}>
                  {(Object.keys(sectors) as SectorId[]).map((id) => (
                    <option key={id} value={id}>
                      {tr(sectors[id].fr.label)}
                    </option>
                  ))}
                </select>
              </label>
              <Field label={tr('Destinataire (facultatif)')} value={input.recipient} onChange={(v) => set('recipient', v)} placeholder="Madame Dupont" />
              <Field
                label={tr('Ce qui vous attire chez eux')}
                value={input.whyCompany}
                onChange={(v) => set('whyCompany', v)}
                placeholder={tr('leur engagement pour l’innovation')}
              />
            </div>
          </Section>

          <Section title={tr('Votre parcours')}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {experiences.map((e) => (
                <Choice key={e.id} active={input.experience === e.id} onClick={() => set('experience', e.id)} small>
                  {e.label}
                </Choice>
              ))}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label={tr('Diplôme')} value={input.diploma} onChange={(v) => set('diploma', v)} placeholder="Licence en informatique" />
              <Field label={tr('Dernière expérience')} value={input.lastJob} onChange={(v) => set('lastJob', v)} placeholder="stagiaire développeur chez Djezzy" />
              <label className="sm:col-span-2">
                <span className={ui.label}>{tr('Une réalisation chiffrée')}</span>
                <input className={ui.input} value={input.achievement} onChange={(e) => set('achievement', e.target.value)} placeholder={tr('réduit de 30 % le temps de traitement des commandes')} />
              </label>
              <label className="sm:col-span-2">
                <span className={ui.label}>{tr('Compétences clés (séparées par des virgules)')}</span>
                <input className={ui.input} value={input.skills} onChange={(e) => set('skills', e.target.value)} placeholder={s.skills.join(', ')} />
              </label>
            </div>
            <p className={`${ui.label} mt-4`}>{tr('Vos qualités (3 maximum)')}</p>
            <div className="flex flex-wrap gap-2">
              {qualityOptions.map((q) => {
                const active = input.qualities.includes(q.fr)
                return (
                  <button
                    key={q.fr}
                    type="button"
                    onClick={() =>
                      set('qualities', active ? input.qualities.filter((x) => x !== q.fr) : input.qualities.length < 3 ? [...input.qualities, q.fr] : input.qualities)
                    }
                    className={`rounded-full px-3 py-1 text-sm transition-colors ${active ? 'bg-primary text-primary-content' : 'bg-base-200 hover:bg-base-300'}`}
                  >
                    {input.lang === 'fr' ? genderize(q.fr, input.gender) : q.en}
                  </button>
                )
              })}
            </div>
          </Section>

          <button className={`${ui.primaryBtn} w-full`} disabled={!ready} onClick={() => generate()}>
            <Sparkles className="h-4 w-4" /> {letter ? tr('Mettre à jour la lettre') : tr('Rédiger ma lettre')}
          </button>
          {!ready && <p className="text-center text-xs text-base-content/50">{tr('Renseignez au moins votre nom, le poste et l’entreprise.')}</p>}
        </div>
      </motion.div>

      {/* Résultat */}
      <div id="lettre-resultat" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        {!letter ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease }}
            className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-base-300 p-10 text-center"
          >
            <FileText className="h-12 w-12 text-primary/40" />
            <p className="mt-4 font-medium">{tr('Votre lettre apparaîtra ici')}</p>
            <p className="mt-2 max-w-sm text-sm text-base-content/60">
              {tr('Structure « vous, moi, nous » recommandée par les recruteurs. Vous pourrez la modifier, en obtenir une autre version et la télécharger en PDF.')}
            </p>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            <div className="overflow-hidden rounded-2xl border border-base-300 bg-white shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 bg-base-200/60 px-4 py-2.5">
                <span className="text-sm font-medium">{tr('Votre lettre (modifiable)')}</span>
                <div className="flex gap-1.5">
                  <IconBtn onClick={another} label={tr('Autre version')}>
                    <RefreshCcw className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn onClick={copy} label={copied ? tr('Copié !') : tr('Copier')}>
                    {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                  </IconBtn>
                  <IconBtn onClick={downloadPdf} label="PDF">
                    <Download className="h-4 w-4" />
                  </IconBtn>
                </div>
              </div>
              <textarea
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                dir="ltr"
                lang={input.lang}
                className="block min-h-[560px] w-full resize-y bg-white p-8 font-serif text-[15px] leading-relaxed text-neutral-800 outline-none"
              />
            </div>

            {review && (
              <div className={`${ui.card} mt-6`}>
                <div className="flex items-center gap-5">
                  <ScoreRing value={review.score} max={100} label={tr('/ 100')} />
                  <div>
                    <p className="font-semibold">{tr('Relecture de votre lettre')}</p>
                    <p className="mt-1 text-sm text-base-content/60">{tr('Les points que les recruteurs regardent en premier.')}</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {review.checks.map((c) => (
                    <li key={c.label} className="flex gap-2.5">
                      {c.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-error" />}
                      <span>
                        <span className="font-medium">{c.label}</span>
                        {!c.ok && c.advice && <span className="block text-base-content/60">{c.advice}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 flex gap-2 rounded-xl bg-primary/5 p-3 text-sm text-base-content/70">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {tr('Relisez et personnalisez toujours votre lettre avant de l’envoyer : ajoutez une anecdote ou un détail sur l’entreprise.')}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-base-content/50">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label>
      <span className={ui.label}>{label}</span>
      <input className={ui.input} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  )
}

function Choice({ active, onClick, children, small }: { active: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border text-start transition-colors ${small ? 'px-3 py-1.5 text-sm' : 'px-3.5 py-2.5 text-sm font-medium'} ${
        active ? 'border-primary bg-primary/5 text-primary ring-2 ring-primary/15' : 'border-base-300 hover:border-base-content/30'
      }`}
    >
      {children}
    </button>
  )
}

function IconBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm hover:bg-base-300" title={label}>
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
