/**
 * Outils d'analyse de texte partagés par les outils « IA locale » du site :
 * aucun appel réseau, tout tourne dans le navigateur.
 */

/** Minuscules, sans accents, sans ponctuation, espaces simples. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9€%+#\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Vrai si un mot-clé (ou le début d'un mot) apparaît dans le texte normalisé. */
export function hasKeyword(normalized: string, keyword: string): boolean {
  const kw = normalize(keyword)
  if (!kw) return false
  return ` ${normalized} `.includes(` ${kw}`)
}

export function countMatches(normalized: string, keywords: string[]): string[] {
  return keywords.filter((k) => hasKeyword(normalized, k))
}

const WORD_CHAR = /[0-9A-Za-z\u00C0-\u024F\u0600-\u06FF]/

export function words(text: string): string[] {
  return text.split(/\s+/).map((w) => w.trim()).filter((w) => WORD_CHAR.test(w))
}

export function sentences(text: string): string[] {
  return text
    .replace(/([.!?…])\s+/g, '$1\n')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => words(s).length > 0)
}

/** Proportion de mots distincts (richesse du vocabulaire), entre 0 et 1. */
export function lexicalVariety(text: string): number {
  const list = words(normalize(text)).filter((w) => w.length > 3)
  if (list.length === 0) return 0
  return new Set(list).size / list.length
}

/** Connecteurs logiques du français, par niveau de difficulté. */
export const connectors = {
  simple: ['et', 'mais', 'parce que', 'puis', 'ensuite', 'alors', 'aussi', 'donc', 'ou'],
  intermediate: [
    'cependant', 'pourtant', 'par contre', 'en effet', 'd abord', 'enfin', 'finalement', 'par exemple',
    'c est pourquoi', 'grace a', 'a cause de', 'tandis que', 'en plus', 'de plus', 'premierement',
    'deuxiemement', 'en conclusion', 'pour conclure', 'd un cote', 'd un autre cote', 'meme si',
  ],
  advanced: [
    'neanmoins', 'toutefois', 'en revanche', 'par consequent', 'ainsi', 'd ailleurs', 'en outre',
    'bien que', 'quoique', 'afin que', 'afin de', 'non seulement', 'dans la mesure ou', 'en somme',
    'force est de constater', 'il convient de', 'certes', 'or', 'des lors', 'au demeurant', 'a l inverse',
  ],
}

export function connectorStats(text: string) {
  const n = normalize(text)
  return {
    simple: countMatches(n, connectors.simple),
    intermediate: countMatches(n, connectors.intermediate),
    advanced: countMatches(n, connectors.advanced),
  }
}

/** Mots d'hésitation à l'oral ou à l'écrit. */
export const hesitations = ['euh', 'bah', 'ben', 'hum', 'genre', 'du coup', 'voila voila', 'je sais pas', 'je ne sais pas trop']

export function hesitationCount(text: string): number {
  const n = normalize(text)
  return hesitations.reduce((acc, h) => acc + (` ${n} `.split(` ${h} `).length - 1), 0)
}

/** Présence de faits précis : nombres, pourcentages, dates. */
export function hasFigures(text: string): boolean {
  return /\d/.test(text)
}

/** Petite fonction de hasard reproductible (pour varier les formulations). */
export function pick<T>(list: T[], seed: number): T {
  return list[Math.abs(Math.floor(seed)) % list.length]
}

export function shuffle<T>(list: T[], random: () => number = Math.random): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/* ------------------------------------------------------------------ */
/* Évaluation d'une réponse par points attendus                        */
/* ------------------------------------------------------------------ */

export type KeyPoint = { label: string; keywords: string[]; weight?: number }
export type RedFlag = { keywords: string[]; advice: string }

export type AnswerScore = {
  score: number // sur 10
  covered: string[]
  missing: string[]
  warnings: string[]
  wordCount: number
}

/**
 * Note une réponse libre sur 10 :
 * couverture des points attendus (7), longueur (2), précision chiffrée (1),
 * moins les alertes et les hésitations.
 */
export function scoreAnswer(
  answer: string,
  keyPoints: KeyPoint[],
  options: { redFlags?: RedFlag[]; minWords?: number } = {},
): AnswerScore {
  const n = normalize(answer)
  const wordCount = words(answer).length
  const minWords = options.minWords ?? 25

  const totalWeight = keyPoints.reduce((a, k) => a + (k.weight ?? 1), 0) || 1
  const covered: string[] = []
  const missing: string[] = []
  let coveredWeight = 0
  for (const kp of keyPoints) {
    if (kp.keywords.some((k) => hasKeyword(n, k))) {
      covered.push(kp.label)
      coveredWeight += kp.weight ?? 1
    } else missing.push(kp.label)
  }

  const warnings: string[] = []
  let penalty = 0
  for (const flag of options.redFlags ?? []) {
    if (flag.keywords.some((k) => hasKeyword(n, k))) {
      warnings.push(flag.advice)
      penalty += 1.5
    }
  }
  const hes = hesitationCount(answer)
  if (hes >= 2) {
    warnings.push('Trop d’hésitations (« euh », « du coup »…) : prenez le temps de formuler des phrases complètes.')
    penalty += Math.min(1.5, hes * 0.3)
  }
  if (wordCount < minWords) warnings.push(`Réponse trop courte (${wordCount} mots) : développez avec des exemples concrets.`)

  const coverage = (coveredWeight / totalWeight) * 7
  const length = clamp(wordCount / minWords, 0, 1) * 2
  const precision = hasFigures(answer) ? 1 : 0
  const score = Math.round(clamp(coverage + length + precision - penalty, 0, 10) * 2) / 2

  return { score, covered, missing, warnings, wordCount }
}
