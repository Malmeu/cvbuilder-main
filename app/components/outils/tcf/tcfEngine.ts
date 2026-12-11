/**
 * Moteur du TCF d'entraînement : composition des séries, correction des QCM,
 * estimation du niveau CECRL et correction locale des productions écrites et orales.
 */
import { allQuestions } from '@/app/data/tcf'
import type {
  TCFLevel,
  TCFMultipleChoiceQuestion,
  TCFQuestion,
  TCFQuestionType,
  TCFSpeakingQuestion,
  TCFWritingQuestion,
} from '@/app/data/tcf/types'
import {
  clamp,
  connectorStats,
  hesitationCount,
  lexicalVariety,
  normalize,
  sentences,
  shuffle,
  words,
} from '@/lib/coach/text'

export const levels: TCFLevel[] = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']
const levelWeight: Record<TCFLevel, number> = { a1: 1, a2: 2, b1: 3, b2: 4, c1: 5, c2: 6 }

export const sectionLabels: Record<TCFQuestionType, string> = {
  'comprehension-orale': 'Compréhension orale',
  'comprehension-ecrite': 'Compréhension écrite',
  grammaire: 'Maîtrise des structures de la langue',
  'expression-ecrite': 'Expression écrite',
  'expression-orale': 'Expression orale',
}

export function isMcq(q: TCFQuestion): q is TCFMultipleChoiceQuestion {
  return 'options' in q
}
export function isWriting(q: TCFQuestion): q is TCFWritingQuestion {
  return q.type === 'expression-ecrite'
}
export function isSpeaking(q: TCFQuestion): q is TCFSpeakingQuestion {
  return q.type === 'expression-orale'
}

/** Mélange les options d'un QCM en suivant la bonne réponse. */
function shuffleOptions(q: TCFMultipleChoiceQuestion): TCFMultipleChoiceQuestion {
  const order = shuffle(q.options.map((_, i) => i))
  return { ...q, options: order.map((i) => q.options[i]), correctAnswer: order.indexOf(q.correctAnswer) }
}

const byLevel = (a: TCFQuestion, b: TCFQuestion) => levelWeight[a.level] - levelWeight[b.level]

/** Série d'entraînement sur une épreuve, éventuellement filtrée par niveau. */
export function buildPractice(type: TCFQuestionType, level: TCFLevel | 'all', count: number): TCFQuestion[] {
  const pool = allQuestions.filter((q) => q.type === type && (level === 'all' || q.level === level))
  return shuffle(pool)
    .slice(0, count)
    .sort(byLevel)
    .map((q) => (isMcq(q) ? shuffleOptions(q) : q))
}

/**
 * Test blanc : questions des trois épreuves obligatoires, de la plus facile
 * à la plus difficile, comme au vrai TCF.
 */
export function buildMockTest(): TCFMultipleChoiceQuestion[] {
  const plan: [TCFQuestionType, number][] = [
    ['comprehension-orale', 8],
    ['grammaire', 12],
    ['comprehension-ecrite', 10],
  ]
  const result: TCFMultipleChoiceQuestion[] = []
  for (const [type, count] of plan) {
    const pool = allQuestions.filter((q): q is TCFMultipleChoiceQuestion => q.type === type && isMcq(q))
    // Répartition équilibrée par niveau
    const perLevel = levels.map((l) => shuffle(pool.filter((q) => q.level === l)))
    const picked: TCFMultipleChoiceQuestion[] = []
    let i = 0
    while (picked.length < count && perLevel.some((l) => l.length)) {
      const bucket = perLevel[i % perLevel.length]
      const q = bucket.shift()
      if (q) picked.push(q)
      i++
    }
    result.push(...picked.sort(byLevel).map(shuffleOptions))
  }
  return result
}

/* ------------------------------------------------------------------ */
/* Score et niveau                                                     */
/* ------------------------------------------------------------------ */

export type McqResult = { question: TCFMultipleChoiceQuestion; answer: number | null }

export type LevelEstimate = {
  points: number // échelle TCF 100-699
  level: string // A1 … C2
  label: string
  bySection: { type: TCFQuestionType; correct: number; total: number }[]
  byLevel: { level: TCFLevel; correct: number; total: number }[]
}

export const cefrLabels: Record<string, string> = {
  'Pré-A1': 'Découverte',
  A1: 'Débutant',
  A2: 'Élémentaire',
  B1: 'Intermédiaire',
  B2: 'Intermédiaire avancé',
  C1: 'Autonome',
  C2: 'Maîtrise',
}

export function pointsToLevel(points: number): string {
  if (points < 100) return 'Pré-A1'
  if (points < 200) return 'A1'
  if (points < 300) return 'A2'
  if (points < 400) return 'B1'
  if (points < 500) return 'B2'
  if (points < 600) return 'C1'
  return 'C2'
}

export function estimateLevel(results: McqResult[]): LevelEstimate {
  let gained = 0
  let possible = 0
  for (const r of results) {
    const w = levelWeight[r.question.level]
    possible += w
    if (r.answer === r.question.correctAnswer) gained += w
  }
  const ratio = possible ? gained / possible : 0
  const points = Math.round(100 + ratio * 599)
  const level = ratio === 0 ? 'Pré-A1' : pointsToLevel(points)

  const sectionTypes = Array.from(new Set(results.map((r) => r.question.type)))
  const bySection = sectionTypes.map((type) => {
    const list = results.filter((r) => r.question.type === type)
    return { type, total: list.length, correct: list.filter((r) => r.answer === r.question.correctAnswer).length }
  })
  const byLevel = levels
    .map((level) => {
      const list = results.filter((r) => r.question.level === level)
      return { level, total: list.length, correct: list.filter((r) => r.answer === r.question.correctAnswer).length }
    })
    .filter((l) => l.total > 0)

  return { points, level, label: cefrLabels[level], bySection, byLevel }
}

/* ------------------------------------------------------------------ */
/* Correction des productions (écrit et oral)                          */
/* ------------------------------------------------------------------ */

export type Criterion = { label: string; score: number; max: number; comment: string }

export type ProductionFeedback = {
  score: number // sur 20, comme au TCF
  level: string
  criteria: Criterion[]
  strengths: string[]
  improvements: string[]
  wordCount: number
}

/** Erreurs fréquentes repérables sans analyse grammaticale complète. */
const commonErrors: { pattern: RegExp; advice: string }[] = [
  { pattern: /\bsi j[’']aurais\b/i, advice: '« Si j’aurais » est incorrect : après « si », utilisez l’imparfait (« si j’avais »).' },
  { pattern: /\bmalgr[ée] que\b/i, advice: '« Malgré que » est à éviter : préférez « bien que » + subjonctif.' },
  { pattern: /\bau jour d[’']aujourd[’']hui\b/i, advice: '« Au jour d’aujourd’hui » est un pléonasme : dites « aujourd’hui ».' },
  { pattern: /\bpallier [àa]\b/i, advice: 'On dit « pallier un problème », sans « à ».' },
  { pattern: /\bse rappeler de\b/i, advice: 'On dit « se rappeler quelque chose » (sans « de ») ou « se souvenir de ».' },
  { pattern: /\bpar rapport [àa] (?:ce que|que)\b/i, advice: 'Évitez « par rapport à ce que » à l’écrit soutenu.' },
  { pattern: /\b(?:je|tu|il|elle|on) (?:vas|va|vont) aller\b/i, advice: 'Évitez « aller aller » : « je vais partir », « je vais me rendre ».' },
  { pattern: /\bc[’']est des\b/i, advice: 'À l’écrit soutenu, préférez « ce sont des ».' },
  { pattern: /\bil faut que (?:je|tu|il|elle|on|nous|vous|ils|elles) (?:va|vas|vont|est|sont|peut|peux|fait|fais)\b/i, advice: 'Après « il faut que », le verbe se met au subjonctif (« que j’aille », « qu’il soit », « qu’il puisse »).' },
  { pattern: /\bles gens (?:est|a|fait)\b/i, advice: '« Les gens » est pluriel : « les gens sont / ont / font ».' },
  { pattern: /\b(?:ils|elles) (?:a|est|va|fait)\b/i, advice: 'Accord sujet-verbe : « ils / elles » demandent la 3ᵉ personne du pluriel (« ils ont », « elles sont »).' },
]

const formalMarkers = ['madame', 'monsieur', 'cordialement', 'veuillez', 'je vous prie', 'salutations', 'bonjour']
const informalMarkers = ['cher', 'chere', 'salut', 'bisous', 'amicalement', 'a bientot', 'coucou', 'bises']

export function evaluateProduction(
  question: TCFWritingQuestion | TCFSpeakingQuestion,
  text: string,
  options: { spoken?: boolean; seconds?: number } = {},
): ProductionFeedback {
  const list = words(text)
  const wordCount = list.length
  const n = normalize(text)
  const sents = sentences(text)
  const avgSentence = sents.length ? wordCount / sents.length : 0
  const conn = connectorStats(text)
  const variety = lexicalVariety(text)
  const lvl = levelWeight[question.level]
  const strengths: string[] = []
  const improvements: string[] = []

  // 1. Réalisation de la tâche (longueur / durée, adaptation au registre)
  const [minW, maxW] = isWriting(question)
    ? [question.minWords, question.maxWords]
    : [Math.round(question.minSeconds * 0.8), Math.round(question.maxSeconds * 2.2)]
  let taskScore = 0
  let taskComment = ''
  if (wordCount === 0) {
    taskComment = 'Aucune production.'
  } else if (wordCount < minW * 0.6) {
    taskScore = 1.5
    taskComment = `Production trop courte : ${wordCount} mots pour ${minW} attendus au minimum.`
    improvements.push(`Développez davantage : visez entre ${minW} et ${maxW} mots${isSpeaking(question) ? ' (environ ' + Math.round(question.minSeconds / 60) + ' à ' + Math.round(question.maxSeconds / 60) + ' minutes de parole)' : ''}.`)
  } else if (wordCount < minW) {
    taskScore = 3
    taskComment = `Un peu court : ${wordCount} mots (minimum ${minW}).`
    improvements.push(`Ajoutez un ou deux exemples pour atteindre ${minW} mots.`)
  } else if (isWriting(question) && wordCount > maxW * 1.25) {
    taskScore = 3.5
    taskComment = `Trop long : ${wordCount} mots (maximum ${maxW}). Au TCF, le dépassement est pénalisé.`
    improvements.push('Respectez la limite de mots : allez à l’essentiel.')
  } else {
    taskScore = 5
    taskComment = `Longueur adaptée (${wordCount} mots).`
    strengths.push('La longueur attendue est respectée.')
  }

  // Registre pour les messages et courriels écrits
  const ctx = normalize(`${question.context} ${question.question}`)
  if (isWriting(question) && wordCount > 0) {
    const formal = /formel|professionnel|administrat|directeur|responsable|madame|monsieur|lettre/.test(ctx)
    const personal = /ami|personnel|invit|famille/.test(ctx)
    if (formal && !formalMarkers.some((m) => n.includes(m))) {
      taskScore -= 1
      improvements.push('Le document est formel : commencez par « Madame, Monsieur, » et terminez par une formule de politesse (« Cordialement », « Veuillez agréer… »).')
    } else if (formal) strengths.push('Le registre formel est bien marqué (formules d’appel et de politesse).')
    if (personal && !informalMarkers.some((m) => ` ${n} `.includes(` ${m}`)) && !n.includes('bonjour')) {
      taskScore -= 0.5
      improvements.push('Pour un message personnel, saluez votre correspondant (« Cher… », « Salut… ») et terminez par une formule amicale.')
    }
  }
  taskScore = clamp(taskScore, 0, 5)

  // 2. Cohérence et cohésion (connecteurs, phrases, paragraphes)
  const connectorPoints =
    Math.min(conn.simple.length, 3) * 0.3 + Math.min(conn.intermediate.length, 3) * 0.6 + Math.min(conn.advanced.length, 3) * 0.9
  const paragraphs = text.split(/\n\s*\n|\n/).filter((p) => p.trim()).length
  let coherence = clamp(1 + connectorPoints + (sents.length >= 3 ? 1 : 0) + (paragraphs >= 2 || options.spoken ? 0.5 : 0), 0, 5)
  if (wordCount === 0) coherence = 0
  const usedConnectors = [...conn.intermediate, ...conn.advanced]
  if (usedConnectors.length >= 2) strengths.push(`Bons connecteurs logiques : ${usedConnectors.slice(0, 4).map((c) => `« ${c.replace(/ /g, ' ')} »`).join(', ')}.`)
  else if (wordCount > 0)
    improvements.push(
      lvl >= 4
        ? 'Structurez votre argumentation avec des connecteurs variés : « en revanche », « par conséquent », « néanmoins », « en outre ».'
        : 'Reliez vos idées avec des connecteurs : « d’abord », « ensuite », « parce que », « cependant », « enfin ».',
    )
  if (!options.spoken && wordCount > 60 && paragraphs < 2) improvements.push('Organisez votre texte en paragraphes (introduction, développement, conclusion).')

  // 3. Richesse du vocabulaire
  let lexicon = wordCount === 0 ? 0 : clamp(1 + variety * 4 + (avgSentence > 10 ? 0.5 : 0), 0, 5)
  if (variety > 0.75 && wordCount > 30) strengths.push('Vocabulaire varié, peu de répétitions.')
  else if (wordCount > 30) {
    lexicon -= 0.5
    improvements.push('Évitez les répétitions : utilisez des synonymes et des mots plus précis.')
  }
  lexicon = clamp(lexicon, 0, 5)

  // 4. Correction de la langue (signes repérables)
  const errors = commonErrors.filter((e) => e.pattern.test(text))
  let correctness = wordCount === 0 ? 0 : 5 - errors.length * 1
  if (!options.spoken) {
    const missingCapital = sents.filter((s) => /^[a-zà-ÿ]/.test(s)).length
    const missingFinal = /[.!?…»)]\s*$/.test(text.trim()) ? 0 : 1
    if (missingCapital > 0) {
      correctness -= Math.min(1.5, missingCapital * 0.5)
      improvements.push('Commencez chaque phrase par une majuscule.')
    }
    if (missingFinal && wordCount > 0) correctness -= 0.5
    if (avgSentence > 35) {
      correctness -= 0.5
      improvements.push('Certaines phrases sont très longues : découpez-les pour gagner en clarté.')
    }
  } else {
    const hes = hesitationCount(text)
    if (hes >= 3) {
      correctness -= 1
      improvements.push('Limitez les hésitations (« euh », « du coup ») : marquez plutôt une courte pause.')
    }
  }
  for (const e of errors) improvements.push(e.advice)
  if (errors.length === 0 && wordCount > 20) strengths.push('Aucune des erreurs fréquentes repérées par l’outil.')
  correctness = clamp(correctness, 0, 5)

  // Une production trop courte ne permet pas d'évaluer la langue
  const lengthFactor = clamp(wordCount / minW, 0, 1)
  if (lengthFactor < 0.6) {
    coherence *= lengthFactor
    lexicon *= lengthFactor
    correctness *= lengthFactor
  }
  const raw = taskScore + coherence + lexicon + correctness // sur 20
  const score = Math.round(clamp(raw, 0, 20) * 2) / 2

  // Niveau démontré : un sujet A1 réussi montre au mieux un A2, jamais un C1
  const ladder = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const base = lvl - 1
  const offset = score >= 16 ? 1 : score >= 12 ? 0 : score >= 7 ? -1 : -2
  const level = score < 3 ? 'A1' : ladder[clamp(base + offset, 0, 5)]

  return {
    score,
    level,
    wordCount,
    strengths: Array.from(new Set(strengths)),
    improvements: Array.from(new Set(improvements)).slice(0, 6),
    criteria: [
      { label: options.spoken ? 'Réalisation de la tâche et durée' : 'Respect de la consigne', score: taskScore, max: 5, comment: taskComment },
      { label: 'Cohérence et cohésion', score: round(coherence), max: 5, comment: `${usedConnectors.length + conn.simple.length} connecteur(s), ${sents.length} phrase(s).` },
      { label: 'Richesse du vocabulaire', score: round(lexicon), max: 5, comment: `${Math.round(variety * 100)} % de mots différents.` },
      { label: options.spoken ? 'Aisance et correction' : 'Correction de la langue', score: round(correctness), max: 5, comment: errors.length ? `${errors.length} erreur(s) fréquente(s) repérée(s).` : 'Pas d’erreur fréquente repérée.' },
    ],
  }
}

const round = (x: number) => Math.round(x * 2) / 2
