'use client'

/**
 * Préparation à l'entretien d'embauche : questions probables selon le secteur,
 * entraînement avec correction locale, réponses modèles et check-list.
 */
import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, ChevronDown, Lightbulb, Mic, Square, Target, Volume2, X } from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'
import { scoreAnswer, type AnswerScore } from '@/lib/coach/text'
import { guessSector, sectors, type SectorId } from '../lettre/letterEngine'
import { buildQuestionSet, categoryLabels, checklist, fill, type JobCategory, type JobQuestion } from './jobQuestions'
import { createRecognition, speak, stopSpeaking, ui, type Recognition } from '../shared'

const ease = [0.22, 1, 0.36, 1] as const

export default function JobInterviewTool() {
  const tr = useTr()
  const [poste, setPoste] = useState('')
  const [entreprise, setEntreprise] = useState('')
  const [sector, setSector] = useState<SectorId>('informatique')
  const [filter, setFilter] = useState<JobCategory | 'all'>('all')
  const [open, setOpen] = useState<string | null>('presentez-vous')
  const [scores, setScores] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const sectorTouched = useRef(false)

  const questions = useMemo(() => buildQuestionSet(sector), [sector])
  const visible = filter === 'all' ? questions : questions.filter((q) => q.category === filter)
  const practiced = Object.keys(scores).filter((id) => questions.some((q) => q.id === id))
  const average = practiced.length ? Math.round((practiced.reduce((a, id) => a + scores[id], 0) / practiced.length) * 10) / 10 : null
  const cats = Array.from(new Set(questions.map((q) => q.category)))

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mb-10 text-center text-lg text-base-content/65">
        {tr('Les questions que le recruteur vous posera, ce qu’il cherche vraiment à savoir et des réponses modèles. Entraînez-vous : chaque réponse est corrigée immédiatement.')}
      </p>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className={ui.card}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>
            <span className={ui.label}>{tr('Poste visé')}</span>
            <input className={ui.input} value={poste} onChange={(e) => {
                setPoste(e.target.value)
                const guess = guessSector(e.target.value)
                if (guess && !sectorTouched.current) setSector(guess)
              }} placeholder="Comptable" />
          </label>
          <label>
            <span className={ui.label}>{tr('Entreprise')}</span>
            <input className={ui.input} value={entreprise} onChange={(e) => setEntreprise(e.target.value)} placeholder="Sonatrach" />
          </label>
          <label>
            <span className={ui.label}>{tr('Secteur')}</span>
            <select className={ui.input} value={sector} onChange={(e) => {
                sectorTouched.current = true
                setSector(e.target.value as SectorId)
              }}>
              {(Object.keys(sectors) as SectorId[]).map((id) => (
                <option key={id} value={id}>
                  {tr(sectors[id].fr.label)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-base-content/60">
            {questions.length} {tr('questions préparées')} · {practiced.length} {tr('travaillée(s)')}
            {average !== null && (
              <>
                {' '}
                · {tr('moyenne')} <strong className="text-base-content">{average}/10</strong>
              </>
            )}
          </span>
        </div>
      </motion.div>

      <div className="mt-8 flex flex-wrap gap-2">
        {(['all', ...cats] as const).map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${filter === c ? 'bg-primary text-primary-content' : 'bg-base-200 hover:bg-base-300'}`}
          >
            {c === 'all' ? tr('Toutes') : tr(categoryLabels[c])}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {visible.map((q, i) => (
          <QuestionCard
            key={q.id}
            q={q}
            index={i}
            poste={poste}
            entreprise={entreprise}
            open={open === q.id}
            onToggle={() => setOpen(open === q.id ? null : q.id)}
            score={scores[q.id]}
            onScore={(s) => setScores((x) => ({ ...x, [q.id]: s }))}
          />
        ))}
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {(
          [
            ['avant', tr('Avant l’entretien')],
            ['pendant', tr('Pendant')],
            ['apres', tr('Après')],
          ] as const
        ).map(([key, title]) => (
          <div key={key} className="rounded-2xl border border-base-300 bg-base-100 p-5">
            <h3 className="font-semibold">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {checklist[key].map((item) => {
                const id = key + item
                return (
                  <li key={item}>
                    <label className="flex cursor-pointer gap-2.5">
                      <input
                        type="checkbox"
                        className="checkbox checkbox-primary checkbox-sm mt-0.5"
                        checked={!!checked[id]}
                        onChange={(e) => setChecked((c) => ({ ...c, [id]: e.target.checked }))}
                      />
                      <span className={checked[id] ? 'text-base-content/40 line-through' : ''}>{tr(item)}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function QuestionCard({
  q,
  index,
  poste,
  entreprise,
  open,
  onToggle,
  score,
  onScore,
}: {
  q: JobQuestion
  index: number
  poste: string
  entreprise: string
  open: boolean
  onToggle: () => void
  score?: number
  onScore: (s: number) => void
}) {
  const tr = useTr()
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<AnswerScore | null>(null)
  const [showModel, setShowModel] = useState(false)
  const [listening, setListening] = useState(false)
  const recRef = useRef<Recognition | null>(null)

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop()
      return
    }
    const rec = createRecognition()
    if (!rec) return
    rec.lang = 'fr-FR'
    rec.continuous = true
    rec.interimResults = false
    const base = answer ? answer.trim() + ' ' : ''
    rec.onresult = (e) => {
      let t = ''
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '
      setAnswer(base + t.trim())
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  const evaluate = () => {
    recRef.current?.stop()
    const r = scoreAnswer(answer, q.keyPoints, { redFlags: q.redFlags, minWords: q.minWords ?? 35 })
    setResult(r)
    onScore(r.score)
  }

  const badge = score === undefined ? null : score >= 8 ? 'bg-success/15 text-success' : score >= 5 ? 'bg-warning/15 text-warning' : 'bg-error/15 text-error'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.4, ease }}
      className={`overflow-hidden rounded-2xl border bg-base-100 transition-colors ${open ? 'border-primary/40 shadow-lg' : 'border-base-300'}`}
    >
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-5 py-4 text-start">
        <span className="shrink-0 rounded-full bg-base-200 px-2.5 py-0.5 text-xs text-base-content/60">{tr(categoryLabels[q.category])}</span>
        <span lang="fr" className="flex-1 font-medium">
          {q.text}
        </span>
        {badge && <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}>{score}/10</span>}
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
            <div className="space-y-4 border-t border-base-300 px-5 pb-5 pt-4" lang="fr" dir="ltr">
              <div className="grid gap-3 sm:grid-cols-2">
                <p className="flex gap-2 rounded-xl bg-base-200/70 p-3 text-sm">
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    <strong>Ce que le recruteur veut savoir : </strong>
                    {q.intent}
                  </span>
                </p>
                <p className="flex gap-2 rounded-xl bg-primary/5 p-3 text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{q.tip}</span>
                </p>
              </div>

              <div className="relative">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={5}
                  placeholder={tr('Votre réponse, comme vous la diriez au recruteur…')}
                  className={`${ui.input} pe-12 leading-relaxed`}
                />
                <button
                  onClick={toggleMic}
                  className={`absolute end-2 top-2 rounded-lg p-2 transition-colors ${listening ? 'bg-error text-error-content' : 'hover:bg-base-200'}`}
                  title={tr('Répondre à l’oral')}
                >
                  {listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button onClick={() => speak(q.text)} className="inline-flex items-center gap-1.5 text-sm text-base-content/60 hover:text-base-content">
                  <Volume2 className="h-4 w-4" /> {tr('Écouter la question')}
                </button>
                <button className={ui.primaryBtn} disabled={answer.trim().split(/\s+/).length < 5} onClick={evaluate}>
                  {tr('Évaluer ma réponse')}
                </button>
              </div>

              {result && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-base-300 p-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-lg px-3 py-1 text-lg font-semibold ${result.score >= 8 ? 'bg-success/15 text-success' : result.score >= 5 ? 'bg-warning/15 text-warning' : 'bg-error/15 text-error'}`}
                    >
                      {result.score}/10
                    </span>
                    <span className="text-sm text-base-content/60">{result.wordCount} mots</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {result.covered.map((c) => (
                      <li key={c} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {c}
                      </li>
                    ))}
                    {result.missing.map((c) => (
                      <li key={c} className="flex gap-2 text-base-content/70">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-error" /> {c}
                      </li>
                    ))}
                    {result.warnings.map((c) => (
                      <li key={c} className="flex gap-2 text-warning">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {c}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              <div>
                <button className="text-sm font-medium text-primary hover:underline" onClick={() => setShowModel((v) => !v)}>
                  {showModel ? tr('Masquer la réponse modèle') : tr('Voir une réponse modèle')}
                </button>
                {showModel && (
                  <p className="mt-2 rounded-xl bg-base-200/70 p-4 text-sm leading-relaxed">
                    {fill(q.model, poste, entreprise)}
                    <button onClick={() => (window.speechSynthesis?.speaking ? stopSpeaking() : speak(fill(q.model, poste, entreprise)))} className="ms-2 inline-flex align-middle text-base-content/50 hover:text-base-content">
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
