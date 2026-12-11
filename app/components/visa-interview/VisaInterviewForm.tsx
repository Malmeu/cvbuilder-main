'use client'

/**
 * Simulateur d'entretien de visa étudiant, 100 % dans le navigateur :
 * questions tirées de la banque, analyse locale des réponses (evaluator.ts),
 * voix et dictée fournies par le navigateur. Aucun appel à une API payante.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  Mic,
  RefreshCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'
import { questionById, themeLabels } from './questionBank'
import {
  agentReaction,
  buildInterview,
  buildReport,
  evaluateAnswer,
  followUpFor,
  type Evaluation,
  type Report,
} from './evaluator'

type Message =
  | { id: number; type: 'agent'; content: string; questionId?: string }
  | { id: number; type: 'user'; content: string; evaluation: Evaluation }

type Mode = 'practice' | 'exam'
type Phase = 'intro' | 'interview' | 'report'

const ease = [0.22, 1, 0.36, 1] as const

/* ------------------------------------------------------------------ */
/* Voix et dictée du navigateur                                        */
/* ------------------------------------------------------------------ */

function speak(text: string, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'fr-FR'
  utterance.rate = 0.98
  const voices = window.speechSynthesis.getVoices()
  const voice = voices.find((v) => v.lang === 'fr-FR' && /google|amelie|thomas|audrey/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith('fr'))
  if (voice) utterance.voice = voice
  if (onEnd) utterance.onend = onEnd
  window.speechSynthesis.speak(utterance)
}

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function createRecognition(): Recognition | null {
  if (typeof window === 'undefined') return null
  const Ctor = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
  return Ctor ? (new Ctor() as Recognition) : null
}

/* ------------------------------------------------------------------ */
/* Petits composants                                                   */
/* ------------------------------------------------------------------ */

const verdictStyle: Record<Evaluation['verdict'], string> = {
  excellent: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  bon: 'bg-sky-50 text-sky-700 ring-sky-200',
  moyen: 'bg-amber-50 text-amber-700 ring-amber-200',
  faible: 'bg-rose-50 text-rose-700 ring-rose-200',
}

function FeedbackCard({ evaluation }: { evaluation: Evaluation }) {
  const tr = useTr()
  const [showModel, setShowModel] = useState(false)
  const verdictLabel = { excellent: tr('Excellent'), bon: tr('Bien'), moyen: tr('À améliorer'), faible: tr('Insuffisant') }[evaluation.verdict]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4, ease }}
      className="mt-2 w-full max-w-[85%] self-end rounded-xl border border-base-300 bg-base-100 p-4 text-sm shadow-sm md:max-w-[80%]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${verdictStyle[evaluation.verdict]}`}>
          {verdictLabel}
        </span>
        <span className="font-semibold tabular-nums text-base-content">{evaluation.score}/10</span>
      </div>

      <div className="mt-3 space-y-1.5" lang="fr">
        {evaluation.strengths.map((s) => (
          <p key={s} className="flex items-start gap-2 text-base-content/75">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {s}
          </p>
        ))}
        {evaluation.missing.map((s) => (
          <p key={s} className="flex items-start gap-2 text-base-content/60">
            <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" /> {s}
          </p>
        ))}
        {evaluation.warnings.map((w) => (
          <p key={w} className="flex items-start gap-2 rounded-md bg-amber-50 p-2 text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {w}
          </p>
        ))}
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs text-base-content/55" lang="fr">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" /> {evaluation.tip}
      </p>

      <button
        type="button"
        onClick={() => setShowModel((v) => !v)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary"
      >
        {showModel ? tr('Masquer la réponse modèle') : tr('Voir une réponse modèle')}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showModel ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {showModel && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
            lang="fr"
            dir="ltr"
          >
            <span className="mt-2 block rounded-lg bg-base-200/70 p-3 italic leading-relaxed text-base-content/75">
              « {evaluation.modelAnswer} »
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function TypingDots() {
  return (
    <div className="inline-flex gap-1 rounded-xl border border-base-300 bg-base-100 px-4 py-3.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-base-content/40"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}

function ScoreRing({ score }: { score: number }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const color = score >= 70 ? '#059669' : score >= 50 ? '#d97706' : '#e11d48'
  return (
    <div className="relative h-36 w-36">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="10" className="text-base-200" />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
          transition={{ duration: 1.4, ease }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-4xl font-semibold tabular-nums"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring' }}
        >
          {score}
        </motion.span>
        <span className="text-xs text-base-content/50">/ 100</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bilan final                                                         */
/* ------------------------------------------------------------------ */

function ReportView({ report, evaluations, onRestart }: { report: Report; evaluations: Evaluation[]; onRestart: () => void }) {
  const tr = useTr()
  const decision = {
    favorable: { title: tr('Avis favorable probable'), text: tr('Vos réponses sont claires et cohérentes. Continuez à vous entraîner pour gagner en aisance.'), style: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
    reserve: { title: tr('Avis réservé'), text: tr('Votre projet tient, mais plusieurs réponses manquent de précision. Travaillez les points ci-dessous.'), style: 'bg-amber-50 text-amber-800 ring-amber-200' },
    defavorable: { title: tr('Risque de refus'), text: tr('Vos réponses ne convainquent pas encore. Préparez des réponses précises avec des faits et des chiffres.'), style: 'bg-rose-50 text-rose-800 ring-rose-200' },
  }[report.decision]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="space-y-8">
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-start">
        <ScoreRing score={report.score} />
        <div className="flex-1">
          <h2 className="text-2xl font-semibold">{tr('Bilan de votre entretien')}</h2>
          <div className={`mt-3 rounded-xl p-4 ring-1 ${decision.style}`}>
            <p className="font-semibold">{decision.title}</p>
            <p className="mt-1 text-sm">{decision.text}</p>
          </div>
          {report.bestTheme && (
            <p className="mt-3 text-sm text-base-content/60">
              {tr('Votre point fort :')} <span className="font-medium text-base-content">{tr(report.bestTheme)}</span>
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">{tr('Résultats par thème')}</h3>
        <div className="space-y-2.5">
          {report.themes.map((t, i) => (
            <div key={t.theme} className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[14rem_1fr_3rem]">
              <span className="truncate text-base-content/70">{tr(t.label)}</span>
              <div className="h-2 overflow-hidden rounded-full bg-base-200">
                <motion.div
                  className={`h-full origin-left rounded-full rtl:origin-right ${t.score >= 7 ? 'bg-emerald-500' : t.score >= 5 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: t.score / 10 }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.8, ease }}
                />
              </div>
              <span className="text-end font-medium tabular-nums">{t.score}/10</span>
            </div>
          ))}
        </div>
      </div>

      {report.priorities.length > 0 && (
        <div>
          <h3 className="mb-3 font-semibold">{tr('À travailler en priorité')}</h3>
          <ul className="space-y-2" lang="fr">
            {report.priorities.map((p) => (
              <li key={p} className="flex items-start gap-2 rounded-lg bg-base-200/60 p-3 text-sm text-base-content/75">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-3 font-semibold">{tr('Détail de vos réponses')}</h3>
        <div className="space-y-2">
          {evaluations.map((e, i) => (
            <details key={i} className="group rounded-lg border border-base-300 bg-base-100">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3 text-sm">
                <span className="min-w-0 truncate" lang="fr">{questionById[e.questionId].text}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${verdictStyle[e.verdict]}`}>{e.score}/10</span>
                  <ChevronDown className="h-4 w-4 text-base-content/40 transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <div className="flex flex-col px-3 pb-3">
                <FeedbackCard evaluation={e} />
              </div>
            </details>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-content hover:bg-brand-800"
        >
          <RefreshCcw className="h-4 w-4" /> {tr('Recommencer un entretien')}
        </button>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Simulateur                                                          */
/* ------------------------------------------------------------------ */

export function VisaInterviewForm() {
  const tr = useTr()
  const [phase, setPhase] = useState<Phase>('intro')
  const [mode, setMode] = useState<Mode>('practice')
  const [voiceOn, setVoiceOn] = useState(true)
  const [queue, setQueue] = useState<string[]>([])
  const [asked, setAsked] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [userInput, setUserInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(true)
  const recognitionRef = useRef<Recognition | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  const currentId = asked[asked.length - 1]
  const current = currentId ? questionById[currentId] : null
  const total = asked.length + queue.length

  useEffect(() => {
    setSpeechSupported(Boolean(createRecognition()))
    // Charge la liste des voix (Chrome la remplit de façon asynchrone).
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices()
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      recognitionRef.current?.stop()
    }
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking])

  const say = useCallback((text: string) => voiceOn && speak(text), [voiceOn])

  const pushAgent = (content: string, questionId?: string) =>
    setMessages((prev) => [...prev, { id: nextId.current++, type: 'agent', content, questionId }])

  const start = () => {
    const plan = buildInterview()
    const [first, ...rest] = plan
    setQueue(rest)
    setAsked([first])
    setEvaluations([])
    setMessages([])
    setPhase('interview')
    const greeting = tr("Bonjour, je suis l'agent consulaire qui va conduire votre entretien.")
    const text = questionById[first].text
    pushAgent(greeting)
    setThinking(true)
    setTimeout(() => {
      setThinking(false)
      pushAgent(text, first)
      say(text)
    }, 900)
  }

  const stopRecording = () => {
    recognitionRef.current?.stop()
    setIsRecording(false)
  }

  const startRecording = () => {
    const recognition = createRecognition()
    if (!recognition) {
      alert(tr("La reconnaissance vocale n'est pas supportée par votre navigateur"))
      return
    }
    window.speechSynthesis?.cancel()
    recognition.lang = 'fr-FR'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.onresult = (event) => {
      setUserInput(Array.from(event.results).map((r) => r[0].transcript).join(''))
    }
    recognition.onend = () => setIsRecording(false)
    recognitionRef.current = recognition
    recognition.start()
    setIsRecording(true)
  }

  const submit = () => {
    if (!current || !userInput.trim() || thinking) return
    stopRecording()
    const answer = userInput.trim()
    const evaluation = evaluateAnswer(current, answer)
    const allEvaluations = [...evaluations, evaluation]
    setEvaluations(allEvaluations)
    setMessages((prev) => [...prev, { id: nextId.current++, type: 'user', content: answer, evaluation }])
    setUserInput('')
    setThinking(true)

    // Relance éventuelle, sinon question suivante du plan.
    const followUp = followUpFor(current, answer, asked)
    const nextQueue = followUp ? [followUp, ...queue] : queue
    const [next, ...rest] = nextQueue

    setTimeout(() => {
      setThinking(false)
      const reaction = mode === 'practice' ? agentReaction(evaluation) : tr('Merci.')
      if (!next) {
        const closing = `${reaction} ${tr("C'est terminé. Merci, nous avons fait le tour de votre dossier.")}`
        pushAgent(closing)
        say(closing)
        setQueue([])
        setTimeout(() => setPhase('report'), 1600)
        return
      }
      const question = questionById[next].text
      pushAgent(reaction)
      pushAgent(question, next)
      say(`${reaction} ${question}`)
      setQueue(rest)
      setAsked((prev) => [...prev, next])
    }, 900 + Math.min(1200, answer.length * 4))
  }

  const reset = () => {
    window.speechSynthesis?.cancel()
    stopRecording()
    setPhase('intro')
    setMessages([])
    setEvaluations([])
    setAsked([])
    setQueue([])
    setUserInput('')
  }

  /* ----------------------------- Intro ----------------------------- */
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="mb-10 text-center text-lg text-base-content/65"
        >
          {tr("Entraînez-vous avec un agent consulaire virtuel : 9 à 11 questions tirées d'une banque de questions réelles, une analyse de chaque réponse et un bilan détaillé.")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7, ease }}
          className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] sm:p-8"
        >
          <h2 className="text-lg font-semibold">{tr('Choisissez votre mode')}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(['practice', 'exam'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-xl border p-4 text-start transition-colors ${
                  mode === m ? 'border-primary ring-2 ring-primary/20' : 'border-base-300 hover:border-base-content/30'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  {m === 'practice' ? <Lightbulb className="h-4 w-4 text-primary" /> : <GraduationCap className="h-4 w-4 text-primary" />}
                  {m === 'practice' ? tr('Entraînement') : tr('Conditions réelles')}
                </span>
                <span className="mt-1 block text-sm text-base-content/60">
                  {m === 'practice'
                    ? tr('Une correction après chaque réponse, avec une réponse modèle.')
                    : tr("L'agent enchaîne les questions. La correction arrive à la fin.")}
                </span>
              </button>
            ))}
          </div>

          <label className="mt-5 flex items-center gap-2 text-sm text-base-content/70">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} />
            {tr("L'agent lit les questions à voix haute")}
          </label>

          <ul className="mt-6 grid gap-2 text-sm text-base-content/60 sm:grid-cols-2">
            {[
              tr("L'entretien se déroule en français, comme au consulat."),
              tr('Répondez à l’écrit ou à l’oral (micro).'),
              tr('Vos réponses restent sur votre appareil.'),
              tr('Chaque entretien est différent.'),
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {item}
              </li>
            ))}
          </ul>

          <button
            onClick={start}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-medium text-primary-content shadow-[0_12px_30px_-10px_rgba(45,68,116,0.7)] transition-colors hover:bg-brand-800"
          >
            {tr("Commencer l'entretien")}
          </button>
        </motion.div>
      </div>
    )
  }

  /* ----------------------------- Bilan ----------------------------- */
  if (phase === 'report') {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-base-300 bg-base-100 p-6 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] sm:p-8">
        <ReportView report={buildReport(evaluations)} evaluations={evaluations} onRestart={reset} />
      </div>
    )
  }

  /* --------------------------- Entretien --------------------------- */
  return (
    <div className="mx-auto max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease }}
        className="mb-8 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] sm:p-6"
      >
        <div className="mb-5 flex items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brand-50">
            <motion.span
              className="absolute inset-0 rounded-full bg-brand-100"
              animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
            <GraduationCap className="relative h-6 w-6 text-primary" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold">
              {tr('Question')} {Math.min(asked.length, total)}/{total}
              {current && <span className="ms-2 text-sm font-normal text-base-content/50">· {tr(themeLabels[current.theme])}</span>}
            </h2>
            <p className="text-sm text-base-content/60">{tr('Agent consulaire - Ambassade de France')}</p>
          </div>
          <div className="ms-auto flex items-center gap-3">
            <button
              onClick={() => {
                if (voiceOn) window.speechSynthesis?.cancel()
                setVoiceOn((v) => !v)
              }}
              className="rounded-md p-2 text-base-content/60 hover:bg-base-200"
              aria-label={voiceOn ? tr('Couper la voix') : tr('Activer la voix')}
              title={voiceOn ? tr('Couper la voix') : tr('Activer la voix')}
            >
              {voiceOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
            <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-base-200 sm:block">
              <motion.div
                className="h-full origin-left rounded-full bg-gradient-to-r from-primary to-sky-400 rtl:origin-right"
                animate={{ scaleX: evaluations.length / Math.max(1, total) }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="h-[420px] overflow-y-auto rounded-xl bg-base-200/60 p-4 sm:p-6">
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    lang="fr"
                    dir="ltr"
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm md:max-w-[80%] md:text-base ${
                      msg.type === 'user'
                        ? 'rounded-ee-sm bg-primary text-primary-content'
                        : msg.questionId
                          ? 'rounded-es-sm border border-base-300 bg-base-100 font-medium'
                          : 'rounded-es-sm border border-base-300 bg-base-100 text-base-content/75'
                    }`}
                  >
                    {msg.content}
                    {msg.type === 'agent' && msg.questionId && (
                      <button
                        onClick={() => speak(msg.content)}
                        className="ms-2 inline-flex translate-y-0.5 text-base-content/40 hover:text-primary"
                        aria-label={tr('Écouter')}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {msg.type === 'user' && mode === 'practice' && <FeedbackCard evaluation={msg.evaluation} />}
                </motion.div>
              ))}
            </AnimatePresence>
            {thinking && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <TypingDots />
              </motion.div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <div className="flex-1">
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit()
              }}
              placeholder={tr('Tapez votre réponse...')}
              rows={3}
              lang="fr"
              disabled={thinking}
              className="w-full resize-y rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 md:text-base"
            />
            <p className="mt-1 text-xs text-base-content/45">{tr('Ctrl + Entrée pour envoyer')}</p>
          </div>
          <div className="flex gap-2 md:w-48 md:flex-col">
            <button
              onClick={submit}
              disabled={thinking || !userInput.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-content hover:bg-brand-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4 rtl:-scale-x-100" /> {tr('Envoyer')}
            </button>
            {speechSupported && (
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm ${
                  isRecording ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-base-300 hover:bg-base-200'
                }`}
              >
                {isRecording ? (
                  <>
                    <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                      <Square className="h-4 w-4" />
                    </motion.span>
                    {tr("Arrêter l'enregistrement")}
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" /> {tr('Répondre en vocal')}
                  </>
                )}
              </button>
            )}
            <button
              onClick={reset}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-base-300 px-4 py-2.5 text-sm hover:bg-base-200"
            >
              <RefreshCcw className="h-4 w-4" /> {tr('Recommencer')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
