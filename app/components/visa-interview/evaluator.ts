/**
 * « IA » locale du simulateur : analyse une réponse sans appel à une API.
 *
 * La note (sur 10) combine :
 *  - la couverture des points attendus (pondérés)    : 7 points
 *  - la longueur suffisante de la réponse            : 2 points
 *  - la présence de faits précis (chiffres, dates…)  : 1 point
 * moins des pénalités pour les signaux d'alerte et les hésitations.
 */
import {
  globalRedFlags,
  hesitationWords,
  interviewThemes,
  questionById,
  questions,
  themeLabels,
  type Question,
  type Theme,
} from './questionBank'

export type Verdict = 'excellent' | 'bon' | 'moyen' | 'faible'

export type Evaluation = {
  questionId: string
  theme: Theme
  score: number
  verdict: Verdict
  strengths: string[]
  missing: string[]
  warnings: string[]
  modelAnswer: string
  tip: string
  wordCount: number
}

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

/** Minuscules, sans accents ni ponctuation : « J’ai réservé ! » → « j ai reserve ». */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Le mot-clé apparaît-il en début de mot ? (« financ » trouve « financement »). */
export function hasKeyword(normalized: string, keyword: string): boolean {
  return ` ${normalized} `.includes(` ${normalize(keyword)}`)
}

const hasAny = (normalized: string, keywords: string[]) => keywords.some((k) => hasKeyword(normalized, k))

/* ------------------------------------------------------------------ */
/* Évaluation d'une réponse                                            */
/* ------------------------------------------------------------------ */

export function evaluateAnswer(question: Question, answer: string): Evaluation {
  const text = normalize(answer)
  const wordCount = text ? text.split(' ').length : 0
  const minWords = question.minWords ?? 20

  // Points attendus
  const totalWeight = question.keyPoints.reduce((sum, p) => sum + (p.weight ?? 1), 0)
  let coveredWeight = 0
  const strengths: string[] = []
  const missing: { label: string; weight: number }[] = []
  for (const point of question.keyPoints) {
    if (hasAny(text, point.keywords)) {
      coveredWeight += point.weight ?? 1
      strengths.push(point.label)
    } else {
      missing.push({ label: point.label, weight: point.weight ?? 1 })
    }
  }
  const coverage = totalWeight ? coveredWeight / totalWeight : 0

  // Longueur
  const lengthScore = Math.min(1, wordCount / minWords)

  // Précision : chiffres, montants, dates, noms propres de tests…
  const precise = /\d/.test(answer) || /\b(tcf|delf|dalf|tef|crous|caf)\b/i.test(answer)

  // Signaux d'alerte
  const warnings: string[] = []
  const flags = [...(question.redFlags ?? []), ...globalRedFlags]
  let flagCount = 0
  for (const flag of flags) {
    if (hasAny(text, flag.keywords) && !warnings.includes(flag.advice)) {
      warnings.push(flag.advice)
      flagCount++
    }
  }

  // Hésitations
  const hesitations = hesitationWords.reduce(
    (n, w) => n + (` ${text} `.split(` ${normalize(w)} `).length - 1),
    0,
  )
  if (hesitations >= 2) {
    warnings.push('Votre réponse contient plusieurs hésitations (« euh », « je pense que »…). Affirmez vos réponses.')
  }
  if (wordCount < minWords * 0.5) {
    warnings.push(`Réponse trop courte (${wordCount} mots). Développez en 2 ou 3 phrases.`)
  } else if (wordCount > 160) {
    warnings.push('Réponse très longue : à l’oral, restez concis (une minute maximum).')
  }

  let score = coverage * 7 + lengthScore * 2 + (precise ? 1 : 0)
  score -= flagCount * 1.5
  score -= Math.min(1, hesitations * 0.25)
  if (wordCount === 0) score = 0
  score = Math.max(0, Math.min(10, Math.round(score * 2) / 2))

  const verdict: Verdict = score >= 8 ? 'excellent' : score >= 6 ? 'bon' : score >= 4 ? 'moyen' : 'faible'

  return {
    questionId: question.id,
    theme: question.theme,
    score,
    verdict,
    strengths,
    missing: missing.sort((a, b) => b.weight - a.weight).map((m) => m.label),
    warnings,
    modelAnswer: question.modelAnswer,
    tip: question.tip,
    wordCount,
  }
}

/* ------------------------------------------------------------------ */
/* Réaction de l'agent consulaire                                      */
/* ------------------------------------------------------------------ */

const reactions: Record<Verdict, string[]> = {
  excellent: ['Très bien, c’est clair et précis.', 'Parfait, merci pour cette réponse complète.', 'D’accord, c’est très convaincant.'],
  bon: ['D’accord, merci.', 'Très bien.', 'Bien, je note.'],
  moyen: ['Je vois. Votre réponse mériterait plus de détails.', 'Hum, d’accord. C’est un peu vague.', 'Je note, mais ce n’est pas encore très précis.'],
  faible: ['Je ne suis pas sûr de bien comprendre votre projet.', 'C’est assez flou. Il faudra être plus précis.', 'Votre réponse ne me convainc pas vraiment.'],
}

const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length]

/** Phrase de l'agent après une réponse : réaction + relance éventuelle sur un point manquant. */
export function agentReaction(evaluation: Evaluation, seed = Date.now()): string {
  let text = pick(reactions[evaluation.verdict], seed)
  if (evaluation.verdict !== 'excellent' && evaluation.missing.length > 0) {
    const first = evaluation.missing[0]
    text += ` Vous ne m’avez pas parlé de ce point : ${first.charAt(0).toLowerCase()}${first.slice(1)}.`
  }
  return text
}

/* ------------------------------------------------------------------ */
/* Déroulé de l'entretien                                              */
/* ------------------------------------------------------------------ */

const MAX_FOLLOW_UPS = 2

/** Tire une question au hasard pour chaque thème : chaque entretien est différent. */
export function buildInterview(random: () => number = Math.random): string[] {
  return interviewThemes.map((theme) => {
    const pool = questions.filter((q) => q.theme === theme && !q.followUpOnly)
    return pool[Math.floor(random() * pool.length)].id
  })
}

/**
 * Relance déclenchée par la réponse, si elle n'a pas déjà été posée
 * et si la limite de relances n'est pas atteinte.
 */
export function followUpFor(question: Question, answer: string, asked: string[]): string | null {
  const followUpsAsked = asked.filter((id) => questionById[id]?.followUpOnly).length
  if (followUpsAsked >= MAX_FOLLOW_UPS) return null
  const text = normalize(answer)
  for (const f of question.followUps ?? []) {
    if (!asked.includes(f.questionId) && hasAny(text, f.when)) return f.questionId
  }
  return null
}

/* ------------------------------------------------------------------ */
/* Bilan final                                                         */
/* ------------------------------------------------------------------ */

export type Decision = 'favorable' | 'reserve' | 'defavorable'

export type Report = {
  score: number // sur 100
  decision: Decision
  themes: { theme: Theme; label: string; score: number }[]
  priorities: string[]
  bestTheme: string | null
}

export function buildReport(evaluations: Evaluation[]): Report {
  const byTheme = new Map<Theme, number[]>()
  for (const e of evaluations) {
    byTheme.set(e.theme, [...(byTheme.get(e.theme) ?? []), e.score])
  }
  const themes = Array.from(byTheme.entries()).map(([theme, scores]) => ({
    theme,
    label: themeLabels[theme],
    score: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
  }))

  const average = evaluations.length ? evaluations.reduce((s, e) => s + e.score, 0) / evaluations.length : 0
  const score = Math.round(average * 10)
  const decision: Decision = score >= 70 ? 'favorable' : score >= 50 ? 'reserve' : 'defavorable'

  // Priorités : alertes d'abord, puis les points manquants des thèmes les plus faibles.
  const tooShort = evaluations.filter((e) => e.warnings.some((w) => w.startsWith('Réponse trop courte'))).length
  const warnings = Array.from(
    new Set(evaluations.flatMap((e) => e.warnings.filter((w) => !w.startsWith('Réponse trop courte')))),
  )
  if (tooShort > 0) {
    warnings.unshift(`${tooShort} réponse${tooShort > 1 ? 's' : ''} trop courte${tooShort > 1 ? 's' : ''} : développez chaque réponse en 2 ou 3 phrases, avec des faits précis.`)
  }
  const weakest = [...evaluations].sort((a, b) => a.score - b.score)
  const missing = weakest.flatMap((e) => (e.missing[0] ? [`${themeLabels[e.theme]} : ${e.missing[0].toLowerCase()}.`] : []))
  const priorities = [...warnings, ...missing].slice(0, 4)

  const best = [...themes].sort((a, b) => b.score - a.score)[0]
  return { score, decision, themes, priorities, bestTheme: best && best.score >= 6 ? best.label : null }
}
