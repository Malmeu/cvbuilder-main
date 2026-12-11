'use client'

/**
 * Préparation au TCF, entièrement dans le navigateur :
 * test blanc chronométré avec estimation du niveau, entraînement par épreuve,
 * correction locale des productions écrites et orales.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Headphones,
  Lightbulb,
  Mic,
  PenLine,
  RefreshCcw,
  Square,
  Timer,
  Volume2,
  X,
} from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'
import type { TCFLevel, TCFMultipleChoiceQuestion, TCFQuestionType, TCFSpeakingQuestion, TCFWritingQuestion } from '@/app/data/tcf/types'
import {
  buildMockTest,
  buildPractice,
  cefrLabels,
  estimateLevel,
  evaluateProduction,
  isMcq,
  levels,
  sectionLabels,
  type LevelEstimate,
  type McqResult,
  type ProductionFeedback,
} from './tcfEngine'
import { ScoreRing, speak, createRecognition, stopSpeaking, type Recognition } from '../shared'

const ease = [0.22, 1, 0.36, 1] as const
const card = 'rounded-2xl border border-base-300 bg-base-100 p-6 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] sm:p-8'
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-content shadow-[0_12px_30px_-10px_rgba(45,68,116,0.7)] transition-colors hover:bg-brand-800 disabled:opacity-50'
const ghostBtn = 'inline-flex items-center justify-center gap-2 rounded-lg border border-base-300 px-5 py-3 text-sm font-medium transition-colors hover:border-base-content/30'

type Screen =
  | { kind: 'home' }
  | { kind: 'mcq'; questions: TCFMultipleChoiceQuestion[]; exam: boolean; title: string }
  | { kind: 'production'; questions: (TCFWritingQuestion | TCFSpeakingQuestion)[]; title: string }
  | { kind: 'result'; estimate: LevelEstimate; results: McqResult[]; exam: boolean; title: string }

const sectionIcons: Record<TCFQuestionType, typeof Headphones> = {
  'comprehension-orale': Headphones,
  'comprehension-ecrite': BookOpen,
  grammaire: Lightbulb,
  'expression-ecrite': PenLine,
  'expression-orale': Mic,
}

export default function TcfTool() {
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  useEffect(() => () => stopSpeaking(), [])
  const go = (s: Screen) => {
    stopSpeaking()
    setScreen(s)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screen.kind}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease }}
      >
        {screen.kind === 'home' && <Home onStart={go} />}
        {screen.kind === 'mcq' && (
          <McqRunner
            {...screen}
            onQuit={() => go({ kind: 'home' })}
            onDone={(results) => go({ kind: 'result', estimate: estimateLevel(results), results, exam: screen.exam, title: screen.title })}
          />
        )}
        {screen.kind === 'production' && <ProductionRunner {...screen} onQuit={() => go({ kind: 'home' })} />}
        {screen.kind === 'result' && <Results {...screen} onRestart={() => go({ kind: 'home' })} />}
      </motion.div>
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ */
/* Accueil                                                             */
/* ------------------------------------------------------------------ */

function Home({ onStart }: { onStart: (s: Screen) => void }) {
  const tr = useTr()
  const [level, setLevel] = useState<TCFLevel | 'all'>('all')
  const sections: TCFQuestionType[] = ['comprehension-orale', 'comprehension-ecrite', 'grammaire', 'expression-ecrite', 'expression-orale']

  const startPractice = (type: TCFQuestionType) => {
    const isProd = type === 'expression-ecrite' || type === 'expression-orale'
    const questions = buildPractice(type, level, isProd ? 3 : 10)
    if (questions.length === 0) return
    const title = tr(sectionLabels[type])
    if (isProd) onStart({ kind: 'production', questions: questions as (TCFWritingQuestion | TCFSpeakingQuestion)[], title })
    else onStart({ kind: 'mcq', questions: questions as TCFMultipleChoiceQuestion[], exam: false, title })
  }

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mb-10 text-center text-lg text-base-content/65">
        {tr('Passez un test blanc chronométré pour estimer votre niveau, ou entraînez-vous épreuve par épreuve avec une correction détaillée.')}
      </p>

      <div className={`${card} relative overflow-hidden`}>
        <div className="pointer-events-none absolute -end-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Timer className="h-3.5 w-3.5" /> {tr('30 questions · 25 minutes')}
            </span>
            <h2 className="mt-3 text-2xl font-semibold">{tr('Test blanc TCF')}</h2>
            <p className="mt-2 max-w-xl text-sm text-base-content/65">
              {tr('Compréhension orale, structures de la langue et compréhension écrite, du niveau A1 au C2. Vous obtenez un score sur 699 et votre niveau CECRL estimé.')}
            </p>
          </div>
          <button
            className={primaryBtn}
            onClick={() => onStart({ kind: 'mcq', questions: buildMockTest(), exam: true, title: tr('Test blanc TCF') })}
          >
            {tr('Commencer le test')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-xl font-semibold">{tr('Entraînement par épreuve')}</h2>
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="me-1 text-base-content/60">{tr('Niveau')} :</span>
          {(['all', ...levels] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`rounded-full px-3 py-1 transition-colors ${level === l ? 'bg-primary text-primary-content' : 'bg-base-200 hover:bg-base-300'}`}
            >
              {l === 'all' ? tr('Tous') : l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((type, i) => {
          const Icon = sectionIcons[type]
          const count = buildPractice(type, level, 999).length
          return (
            <motion.button
              key={type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.5, ease }}
              whileHover={{ y: -4 }}
              disabled={count === 0}
              onClick={() => startPractice(type)}
              className="group rounded-2xl border border-base-300 bg-base-100 p-5 text-start transition-shadow hover:shadow-lg disabled:opacity-40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-4 block font-semibold">{tr(sectionLabels[type])}</span>
              <span className="mt-1 block text-sm text-base-content/60">
                {count} {tr('sujets disponibles')}
              </span>
            </motion.button>
          )
        })}
      </div>

      <ul className="mt-10 grid gap-2 text-sm text-base-content/60 sm:grid-cols-2">
        {[
          tr('Les questions vont du niveau A1 au niveau C2, comme au vrai TCF.'),
          tr('Les audios peuvent être écoutés deux fois pendant le test.'),
          tr('Les productions écrites et orales sont corrigées sur 20.'),
          tr('Vos réponses restent sur votre appareil.'),
        ].map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* QCM                                                                 */
/* ------------------------------------------------------------------ */

function AudioBlock({ question, limit }: { question: TCFMultipleChoiceQuestion; limit: boolean }) {
  const tr = useTr()
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const max = limit ? 2 : Infinity
  useEffect(() => {
    setPlays(0)
    setPlaying(false)
  }, [question.id])

  const play = () => {
    if (plays >= max) return
    setPlays((p) => p + 1)
    if (question.audioUrl && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play()
      setPlaying(true)
    } else if (question.script) {
      setPlaying(true)
      speak(question.script, () => setPlaying(false), 0.92)
    }
  }

  return (
    <div className="flex items-center gap-4 rounded-xl bg-base-200/70 p-4">
      {question.audioUrl && <audio ref={audioRef} src={question.audioUrl} preload="auto" onEnded={() => setPlaying(false)} />}
      <button
        onClick={play}
        disabled={plays >= max || playing}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content transition-transform hover:scale-105 disabled:opacity-50"
        aria-label={tr('Écouter')}
      >
        {playing ? <Volume2 className="h-5 w-5 animate-pulse" /> : <Headphones className="h-5 w-5" />}
      </button>
      <div className="text-sm">
        <p className="font-medium">{playing ? tr('Lecture en cours…') : tr('Écouter le document')}</p>
        <p className="text-base-content/60">
          {limit ? `${tr('Écoutes restantes')} : ${Math.max(0, max - plays)}` : tr('Écoutes illimitées en entraînement')}
        </p>
      </div>
    </div>
  )
}

function McqRunner({
  questions,
  exam,
  title,
  onDone,
  onQuit,
}: {
  questions: TCFMultipleChoiceQuestion[]
  exam: boolean
  title: string
  onDone: (r: McqResult[]) => void
  onQuit: () => void
}) {
  const tr = useTr()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null))
  const [revealed, setRevealed] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const q = questions[index]
  const chosen = answers[index]

  const finish = () => onDone(questions.map((question, i) => ({ question, answer: answers[i] })))
  const finishRef = useRef(finish)
  finishRef.current = finish

  useEffect(() => {
    if (!exam) return
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [exam])
  useEffect(() => {
    if (exam && secondsLeft <= 0) finishRef.current()
  }, [exam, secondsLeft])

  const choose = (i: number) => {
    if (!exam && revealed) return
    setAnswers((a) => a.map((v, k) => (k === index ? i : v)))
    if (!exam) setRevealed(true)
  }
  const next = () => {
    stopSpeaking()
    setRevealed(false)
    if (index + 1 >= questions.length) finish()
    else setIndex(index + 1)
  }

  const mm = String(Math.max(0, Math.floor(secondsLeft / 60))).padStart(2, '0')
  const ss = String(Math.max(0, secondsLeft % 60)).padStart(2, '0')
  const score = answers.filter((a, i) => a === questions[i].correctAnswer).length

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-4 text-sm">
        <button onClick={onQuit} className="inline-flex items-center gap-1.5 text-base-content/60 hover:text-base-content">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {tr('Quitter')}
        </button>
        <span className="font-medium">{title}</span>
        {exam ? (
          <span className={`inline-flex items-center gap-1.5 tabular-nums ${secondsLeft < 120 ? 'text-error' : 'text-base-content/70'}`}>
            <Clock className="h-4 w-4" /> {mm}:{ss}
          </span>
        ) : (
          <span className="text-base-content/60">
            {score} / {questions.length}
          </span>
        )}
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-base-300">
        <motion.div className="h-full bg-primary" animate={{ width: `${((index + (chosen !== null ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease }}
          className={card}
        >
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{tr(sectionLabels[q.type])}</span>
            <span className="rounded-full bg-base-200 px-2.5 py-1">{q.level.toUpperCase()}</span>
            <span className="text-base-content/50">
              {tr('Question')} {index + 1} / {questions.length}
            </span>
          </div>

          <div lang="fr" dir="ltr" className="space-y-4">
            {q.context && <p className="text-sm uppercase tracking-wide text-base-content/50">{q.context}</p>}
            {q.type === 'comprehension-orale' && <AudioBlock question={q} limit={exam} />}
            {q.text && q.type !== 'comprehension-orale' && (
              <blockquote className="rounded-xl border-s-4 border-primary/40 bg-base-200/60 p-4 leading-relaxed">{q.text}</blockquote>
            )}
            <p className="text-lg font-medium">{q.question}</p>

            <div className="grid gap-2.5">
              {q.options.map((opt, i) => {
                const isChosen = chosen === i
                const isRight = i === q.correctAnswer
                const show = !exam && revealed
                return (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-start transition-colors ${
                      show && isRight
                        ? 'border-success bg-success/10'
                        : show && isChosen
                          ? 'border-error bg-error/10'
                          : isChosen
                            ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                            : 'border-base-300 hover:border-base-content/30'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-base-200 text-xs font-semibold">
                      {show && isRight ? <Check className="h-4 w-4 text-success" /> : show && isChosen ? <X className="h-4 w-4 text-error" /> : String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>

            {!exam && revealed && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-base-200/70 p-4 text-sm">
                <p className="font-medium">{chosen === q.correctAnswer ? '✓ Bonne réponse.' : '✗ Ce n’est pas la bonne réponse.'}</p>
                <p className="mt-1 text-base-content/70">{q.explanation}</p>
                {q.script && <p className="mt-3 border-t border-base-300 pt-3 italic text-base-content/60">« {q.script} »</p>}
              </motion.div>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            {exam && index > 0 && (
              <button className={ghostBtn} onClick={() => setIndex(index - 1)}>
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {tr('Précédente')}
              </button>
            )}
            <button className={primaryBtn} disabled={chosen === null} onClick={next}>
              {index + 1 >= questions.length ? tr('Voir mes résultats') : tr('Question suivante')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Résultats des QCM                                                   */
/* ------------------------------------------------------------------ */

function Results({
  estimate,
  results,
  exam,
  title,
  onRestart,
}: {
  estimate: LevelEstimate
  results: McqResult[]
  exam: boolean
  title: string
  onRestart: () => void
}) {
  const tr = useTr()
  const correct = results.filter((r) => r.answer === r.question.correctAnswer).length
  const [showReview, setShowReview] = useState(false)
  const advice = useMemo(() => {
    const weakest = [...estimate.bySection].sort((a, b) => a.correct / a.total - b.correct / b.total)[0]
    return weakest
  }, [estimate])

  return (
    <div className="mx-auto max-w-3xl">
      <div className={`${card} text-center`}>
        <p className="text-sm text-base-content/60">{title}</p>
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
          <ScoreRing value={exam ? estimate.points : correct} max={exam ? 699 : results.length} label={exam ? '/ 699' : `/ ${results.length}`} />
          <div className="text-center sm:text-start">
            <p className="text-sm text-base-content/60">{tr('Niveau estimé')}</p>
            <p className="text-5xl font-bold text-primary">{estimate.level}</p>
            <p className="mt-1 font-medium">{tr(estimate.label)}</p>
            <p className="mt-2 text-sm text-base-content/60">
              {correct} {tr('bonnes réponses sur')} {results.length}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-3 text-start">
          {estimate.bySection.map((s) => (
            <Bar key={s.type} label={tr(sectionLabels[s.type])} value={s.correct} max={s.total} />
          ))}
        </div>

        {estimate.byLevel.length > 1 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs">
            {estimate.byLevel.map((l) => (
              <span key={l.level} className={`rounded-full px-3 py-1 ${l.correct / l.total >= 0.5 ? 'bg-success/15 text-success' : 'bg-base-200 text-base-content/60'}`}>
                {l.level.toUpperCase()} : {l.correct}/{l.total}
              </span>
            ))}
          </div>
        )}

        {advice && advice.correct / advice.total < 0.7 && (
          <p className="mt-6 rounded-xl bg-primary/5 p-4 text-sm text-base-content/75">
            <Lightbulb className="me-1.5 inline h-4 w-4 text-primary" />
            {tr('Point à travailler en priorité')} : <strong>{tr(sectionLabels[advice.type])}</strong>.
          </p>
        )}
        {exam && (
          <p className="mt-4 text-xs text-base-content/50">
            {tr('Estimation indicative : le vrai TCF comporte 76 questions et un barème officiel.')}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button className={ghostBtn} onClick={() => setShowReview((v) => !v)}>
            {showReview ? tr('Masquer la correction') : tr('Voir la correction')}
          </button>
          <button className={primaryBtn} onClick={onRestart}>
            <RefreshCcw className="h-4 w-4" /> {tr('Nouvel entraînement')}
          </button>
        </div>
      </div>

      {showReview && (
        <div className="mt-6 space-y-3" lang="fr" dir="ltr">
          {results.map(({ question: q, answer }, i) => {
            const ok = answer === q.correctAnswer
            return (
              <div key={q.id + i} className="rounded-xl border border-base-300 bg-base-100 p-4 text-sm">
                <p className="flex items-start gap-2 font-medium">
                  {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-error" />}
                  <span>
                    {i + 1}. {q.question} {q.text && q.type === 'grammaire' && <em className="text-base-content/60">— {q.text}</em>}
                  </span>
                </p>
                {!ok && (
                  <p className="mt-1 ps-6 text-base-content/60">
                    {answer !== null && <>Votre réponse : {q.options[answer]} · </>}Bonne réponse : <strong>{q.options[q.correctAnswer]}</strong>
                  </p>
                )}
                <p className="mt-1 ps-6 text-base-content/60">{q.explanation}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max ? (value / max) * 100 : 0
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-base-content/60">
          {value} / {max}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-base-300">
        <motion.div
          className={`h-full ${pct >= 70 ? 'bg-success' : pct >= 45 ? 'bg-warning' : 'bg-error'}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease }}
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Expression écrite et orale                                          */
/* ------------------------------------------------------------------ */

function ProductionRunner({
  questions,
  title,
  onQuit,
}: {
  questions: (TCFWritingQuestion | TCFSpeakingQuestion)[]
  title: string
  onQuit: () => void
}) {
  const tr = useTr()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [feedback, setFeedback] = useState<ProductionFeedback | null>(null)
  const [showExample, setShowExample] = useState(false)
  const q = questions[index]
  const spoken = q.type === 'expression-orale'

  // Oral : préparation puis prise de parole
  const [stage, setStage] = useState<'idle' | 'prep' | 'talk'>('idle')
  const [clock, setClock] = useState(0)
  const [listening, setListening] = useState(false)
  const recRef = useRef<Recognition | null>(null)
  const startedAt = useRef(0)

  useEffect(() => {
    if (stage === 'idle') return
    const id = setInterval(() => setClock((c) => c - 1), 1000)
    return () => clearInterval(id)
  }, [stage])
  useEffect(() => {
    if (!spoken || clock > 0) return
    if (stage === 'prep') beginTalk()
    else if (stage === 'talk') stopTalk()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock])

  const startPrep = () => {
    if (!('preparationTime' in q)) return
    setStage('prep')
    setClock(q.preparationTime)
  }
  const beginTalk = () => {
    if (!('speakingTime' in q)) return
    setStage('talk')
    setClock(q.speakingTime)
    startedAt.current = Date.now()
    const rec = createRecognition()
    if (!rec) return
    rec.lang = 'fr-FR'
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      let t = ''
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '
      setText(t.trim())
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    rec.start()
    setListening(true)
  }
  const stopTalk = () => {
    recRef.current?.stop()
    setListening(false)
    setStage('idle')
  }

  const submit = () => {
    stopTalk()
    const seconds = startedAt.current ? (Date.now() - startedAt.current) / 1000 : undefined
    setFeedback(evaluateProduction(q, text, { spoken, seconds }))
  }
  const next = () => {
    setFeedback(null)
    setText('')
    setShowExample(false)
    setStage('idle')
    startedAt.current = 0
    if (index + 1 >= questions.length) onQuit()
    else setIndex(index + 1)
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length
  const range = 'minWords' in q ? `${q.minWords}–${q.maxWords} ${tr('mots')}` : `${Math.round(q.minSeconds / 60)}–${Math.round(q.maxSeconds / 60)} min`

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between text-sm">
        <button onClick={onQuit} className="inline-flex items-center gap-1.5 text-base-content/60 hover:text-base-content">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {tr('Quitter')}
        </button>
        <span className="font-medium">{title}</span>
        <span className="text-base-content/60">
          {tr('Sujet')} {index + 1} / {questions.length}
        </span>
      </div>

      <div className={card}>
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-base-200 px-2.5 py-1">{q.level.toUpperCase()}</span>
          <span className="rounded-full bg-base-200 px-2.5 py-1">{range}</span>
          <span className="text-base-content/50">{q.context}</span>
        </div>
        <p lang="fr" dir="ltr" className="text-lg font-medium leading-relaxed">
          {q.question}
        </p>

        {!feedback && (
          <>
            {spoken && (
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-base-200/70 p-4 text-sm">
                {stage === 'idle' && (
                  <>
                    <button className={primaryBtn} onClick={startPrep}>
                      <Timer className="h-4 w-4" /> {tr('Préparation')} ({'preparationTime' in q ? q.preparationTime : 0} s)
                    </button>
                    <button className={ghostBtn} onClick={beginTalk}>
                      <Mic className="h-4 w-4" /> {tr('Parler maintenant')}
                    </button>
                  </>
                )}
                {stage === 'prep' && (
                  <>
                    <span className="font-medium tabular-nums">
                      {tr('Préparation')} : {clock} s
                    </span>
                    <button className={ghostBtn} onClick={beginTalk}>
                      <Mic className="h-4 w-4" /> {tr('Je suis prêt(e)')}
                    </button>
                  </>
                )}
                {stage === 'talk' && (
                  <>
                    <span className="inline-flex items-center gap-2 font-medium tabular-nums text-error">
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-error" /> {tr('Parlez')} : {clock} s
                    </span>
                    <button className={ghostBtn} onClick={stopTalk}>
                      <Square className="h-4 w-4" /> {tr('Arrêter')}
                    </button>
                  </>
                )}
                {stage === 'talk' && !listening && !text && (
                  <span className="text-base-content/60">{tr('Dictée indisponible sur ce navigateur : tapez votre réponse ci-dessous.')}</span>
                )}
              </div>
            )}

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              lang="fr"
              dir="ltr"
              rows={spoken ? 6 : 10}
              placeholder={spoken ? tr('Votre réponse orale s’affiche ici (vous pouvez aussi l’écrire).') : tr('Rédigez votre texte ici…')}
              className="mt-5 w-full rounded-xl border border-base-300 bg-base-100 p-4 leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="tabular-nums text-base-content/60">
                {wordCount} {tr('mots')}
              </span>
              <button className={primaryBtn} disabled={wordCount < 5} onClick={submit}>
                {tr('Corriger ma production')}
              </button>
            </div>
          </>
        )}

        {feedback && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <ScoreRing value={feedback.score} max={20} label="/ 20" />
              <div className="w-full flex-1 space-y-3">
                {feedback.criteria.map((c) => (
                  <div key={c.label}>
                    <Bar label={tr(c.label)} value={c.score} max={c.max} />
                    <p className="mt-0.5 text-xs text-base-content/50" lang="fr" dir="ltr">
                      {c.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-center text-sm">
              {tr('Niveau estimé de cette production')} : <strong>{feedback.level}</strong> · {tr(cefrLabels[feedback.level])}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2" lang="fr" dir="ltr">
              {feedback.strengths.length > 0 && (
                <ul className="space-y-1.5 rounded-xl bg-success/10 p-4 text-sm">
                  {feedback.strengths.map((s) => (
                    <li key={s} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {s}
                    </li>
                  ))}
                </ul>
              )}
              {feedback.improvements.length > 0 && (
                <ul className="space-y-1.5 rounded-xl bg-warning/10 p-4 text-sm">
                  {feedback.improvements.map((s) => (
                    <li key={s} className="flex gap-2">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 rounded-xl border border-base-300 p-4 text-sm" lang="fr" dir="ltr">
              <p className="font-medium">Ce que l’examinateur évalue :</p>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-base-content/70">
                {q.criteria.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            {q.example && (
              <div className="mt-4">
                <button className="text-sm font-medium text-primary hover:underline" onClick={() => setShowExample((v) => !v)}>
                  {showExample ? tr('Masquer l’exemple') : spoken ? tr('Voir un début de réponse') : tr('Voir un exemple de réponse')}
                </button>
                {showExample && (
                  <p lang="fr" dir="ltr" className="mt-2 whitespace-pre-line rounded-xl bg-base-200/70 p-4 text-sm leading-relaxed">
                    {q.example}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button className={ghostBtn} onClick={() => setFeedback(null)}>
                {tr('Améliorer mon texte')}
              </button>
              <button className={primaryBtn} onClick={next}>
                {index + 1 >= questions.length ? tr('Terminer') : tr('Sujet suivant')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
