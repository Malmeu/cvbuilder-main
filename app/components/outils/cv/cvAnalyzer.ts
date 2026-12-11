/**
 * Analyseur de CV local : vérifie la structure, l'impact du contenu,
 * la lisibilité par les logiciels de recrutement (ATS) et, si une offre
 * est fournie, l'adéquation des mots-clés. Aucune IA externe.
 */
import { clamp, hasKeyword, normalize, words } from '@/lib/coach/text'

export type Category = 'structure' | 'impact' | 'lisibilite' | 'offre'

export type Finding = {
  ok: boolean
  category: Category
  title: string
  detail: string
  weight: number // importance du point (1 à 3)
}

export type CvReport = {
  score: number
  categories: { id: Category; label: string; score: number }[]
  findings: Finding[]
  sections: { label: string; found: boolean }[]
  stats: { words: number; actionVerbs: number; figures: number; years: number; bullets: number }
  keywords?: { matched: string[]; missing: string[]; rate: number }
  verdict: string
}

export const categoryLabels: Record<Category, string> = {
  structure: 'Structure',
  impact: 'Contenu et impact',
  lisibilite: 'Lisibilité et ATS',
  offre: 'Adéquation à l’offre',
}

const sectionDefs: { label: string; keys: string[]; essential: boolean }[] = [
  { label: 'Profil / résumé', keys: ['profil', 'resume professionnel', 'a propos', 'summary', 'profile', 'objectif', 'about me'], essential: false },
  { label: 'Expérience professionnelle', keys: ['experience', 'experiences', 'parcours professionnel', 'emplois', 'work history', 'employment'], essential: true },
  { label: 'Formation', keys: ['formation', 'formations', 'education', 'diplome', 'diplomes', 'etudes', 'cursus', 'academic'], essential: true },
  { label: 'Compétences', keys: ['competences', 'competence', 'skills', 'savoir faire', 'aptitudes', 'outils', 'expertise'], essential: true },
  { label: 'Langues', keys: ['langues', 'languages', 'langue'], essential: false },
  { label: 'Centres d’intérêt', keys: ['centres d interet', 'centres d interets', 'loisirs', 'interets', 'interests', 'hobbies', 'activites'], essential: false },
]

const actionVerbs = [
  // français (formes conjuguées ou infinitives, comparées par début de mot)
  'gere', 'gerer', 'pilote', 'piloter', 'dirige', 'diriger', 'organise', 'organiser', 'concu', 'concevoir', 'developpe', 'developper',
  'cree', 'creer', 'mis en place', 'mettre en place', 'lance', 'lancer', 'realise', 'realiser', 'optimise', 'optimiser', 'ameliore',
  'ameliorer', 'reduit', 'reduire', 'augmente', 'augmenter', 'negocie', 'negocier', 'encadre', 'encadrer', 'forme', 'former',
  'coordonne', 'coordonner', 'analyse', 'analyser', 'supervise', 'superviser', 'redige', 'rediger', 'assure', 'assurer', 'conduit',
  'conduire', 'deploye', 'deployer', 'automatise', 'automatiser', 'accompagne', 'accompagner', 'contribue', 'contribuer', 'elabore',
  'elaborer', 'implemente', 'implementer', 'traite', 'traiter', 'vendu', 'vendre', 'fidelise', 'fideliser', 'recrute', 'recruter',
  // anglais
  'managed', 'led', 'designed', 'developed', 'built', 'created', 'launched', 'improved', 'increased', 'reduced', 'delivered',
  'implemented', 'coordinated', 'negotiated', 'trained', 'supervised', 'analysed', 'analyzed', 'organised', 'organized', 'achieved',
]

const cliches = ['dynamique', 'motive', 'motivee', 'passionne', 'passionnee', 'polyvalent', 'polyvalente', 'serieux', 'serieuse', 'team player', 'hard working', 'hardworking', 'dynamic', 'motivated', 'passionate']

const stopwords = new Set(
  (
    'les des une pour avec dans sur par aux est sont vous nous votre vos notre nos leur leurs qui que quoi dont ces cette cet son ses sans plus moins tres ' +
    'etre avoir fait faire ainsi entre chez comme tout tous toute toutes autre autres mais donc car aussi bien afin lors depuis vers sous selon ' +
    'competences competence requises qualites poste profil mission missions entreprise societe candidat candidate recherche recherchons rejoindre equipe equipes travail emploi offre ' +
    'annee annees experience experiences minimum souhaitee souhaite requis requise niveau bonne bonnes bon bons capacite connaissance connaissances ' +
    'the and for with you your our are will this that from have has job role team work years year must strong ability skills experience ' +
    'contrat type temps plein partiel salaire avantages lieu date debut cdi cdd stage alternance h/f f/h'
  ).split(/\s+/),
)

/** Mots-clés d'une offre : termes fréquents, techniques ou en majuscules. */
export function extractKeywords(offer: string): string[] {
  const scores = new Map<string, number>()
  const add = (k: string, w: number) => scores.set(k, (scores.get(k) ?? 0) + w)

  // Termes techniques tels qu'écrits (React, SQL, Excel, Node.js, C++, SAP…)
  const tech = offer.match(/(?:^|[\s,;:(/])([A-Z][A-Za-zÀ-ÿ0-9+#.]+(?:[ .][A-Z][A-Za-zÀ-ÿ0-9+#]+)?)/g)?.map((m) => m.replace(/^[\s,;:(/]+/, '').replace(/\.$/, '')) ?? []
  for (const t of tech) {
    const n = normalize(t)
    if (n.length > 1 && !stopwords.has(n) && !/^(le|la|les|nous|vous|vos|votre|notre|au|en|un|une|des|dans|pour|avec|the|we|our|you|your|in|de|du|ce|cette|il|elle|si|et|ou|a)$/.test(n)) add(n, 1.5)
  }
  // Mots fréquents
  for (const w of normalize(offer).split(' ')) {
    if (w.length < 4 || stopwords.has(w) || /^\d+$/.test(w)) continue
    add(w, 1)
  }
  const ranked = Array.from(scores.entries())
    .filter(([k, v]) => v >= 1.5 || k.length >= 6)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k)
  // Retire les doublons partiels (« node » quand « node js » est déjà là)
  return ranked.filter((k) => !ranked.some((other) => other !== k && other.split(' ').includes(k))).slice(0, 18)
}

export function analyzeCv(text: string, offer = ''): CvReport {
  const n = normalize(text)
  const wordList = words(text)
  const wordCount = wordList.length
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const findings: Finding[] = []
  const add = (f: Finding) => findings.push(f)

  /* ---------------- Structure ---------------- */
  const sections = sectionDefs.map((s) => ({
    label: s.label,
    essential: s.essential,
    // Un titre de section est une ligne courte qui commence par le mot-clé
    found: lines.some((l) => {
      const nl = normalize(l)
      return nl.split(' ').length <= 6 && s.keys.some((k) => nl.startsWith(k) || nl === k)
    }) || s.keys.some((k) => hasKeyword(n, k)),
  }))
  const missingEssential = sections.filter((s) => s.essential && !s.found)
  add({
    ok: missingEssential.length === 0,
    category: 'structure',
    weight: 3,
    title: missingEssential.length === 0 ? 'Les rubriques essentielles sont présentes' : `Rubrique(s) manquante(s) : ${missingEssential.map((s) => s.label).join(', ')}`,
    detail: 'Un recruteur et un ATS cherchent d’abord « Expérience », « Formation » et « Compétences ». Utilisez ces intitulés standards.',
  })
  const hasProfile = sections[0].found
  add({
    ok: hasProfile,
    category: 'structure',
    weight: 2,
    title: hasProfile ? 'Accroche / profil en tête de CV' : 'Pas d’accroche en haut du CV',
    detail: 'Deux ou trois lignes sous votre nom résument qui vous êtes, ce que vous savez faire et le poste visé.',
  })
  add({
    ok: sections[4].found,
    category: 'structure',
    weight: 1,
    title: sections[4].found ? 'Langues indiquées' : 'Rubrique « Langues » absente',
    detail: 'Indiquez vos langues avec un niveau précis (ex. : Français C1, Anglais B2 — TOEIC 850).',
  })

  const years = (text.match(/\b(19[7-9]\d|20[0-3]\d)\b/g) ?? []).length
  add({
    ok: years >= 2,
    category: 'structure',
    weight: 2,
    title: years >= 2 ? 'Expériences datées' : 'Peu ou pas de dates',
    detail: 'Chaque expérience et formation doit avoir des dates (mois et année), de la plus récente à la plus ancienne.',
  })

  /* ---------------- Contenu et impact ---------------- */
  const verbsFound = actionVerbs.filter((v) => hasKeyword(n, v))
  add({
    ok: verbsFound.length >= 4,
    category: 'impact',
    weight: 3,
    title: `${verbsFound.length} verbe(s) d’action`,
    detail:
      verbsFound.length >= 4
        ? 'Bien : vos missions sont décrites avec des verbes d’action.'
        : 'Commencez chaque mission par un verbe d’action : « Géré », « Développé », « Négocié », « Réduit », « Encadré »…',
  })
  const figureMatches = text.match(/\b\d+(?:[.,]\d+)?\s?(?:%|€|k€|M€|DA|DZD|\$|K\b|k\b|M\b|clients?|personnes|projets?|collaborateurs|utilisateurs|ventes|heures|jours|mois|stagiaires|membres|commandes|dossiers|sites|pays|magasins|produits|articles|candidats|patients|élèves|étudiants|salariés|agents)/gi) ?? []
  // Puces qui contiennent un nombre (hors années) : « Géré 3 filiales »
  const bulletFigures = lines.filter((l) => /^[•\-–▪●◦*]/.test(l) && /\d/.test(l.replace(/\b(19|20)\d{2}\b/g, ''))).length
  const figureCount = Math.max(figureMatches.length, bulletFigures)
  add({
    ok: figureCount >= 3,
    category: 'impact',
    weight: 3,
    title: `${figureCount} résultat(s) chiffré(s)`,
    detail:
      figureCount >= 3
        ? 'Bien : vos réalisations sont mesurables.'
        : 'Chiffrez vos résultats : « +20 % de ventes », « équipe de 5 personnes », « 300 clients suivis ».',
  })
  const jeCount = (` ${n} `.match(/ je /g) ?? []).length
  add({
    ok: jeCount <= 2,
    category: 'impact',
    weight: 1,
    title: jeCount <= 2 ? 'Style télégraphique respecté' : `« Je » utilisé ${jeCount} fois`,
    detail: 'Sur un CV, évitez « je » : écrivez « Gestion de 3 projets » plutôt que « Je gérais 3 projets ».',
  })
  const clicheFound = cliches.filter((c) => hasKeyword(n, c))
  add({
    ok: clicheFound.length <= 2,
    category: 'impact',
    weight: 1,
    title: clicheFound.length <= 2 ? 'Peu de qualités creuses' : `Qualités génériques : ${clicheFound.slice(0, 4).join(', ')}`,
    detail: 'Les adjectifs comme « dynamique » ou « motivé » ne prouvent rien. Remplacez-les par un exemple concret.',
  })
  const bullets = lines.filter((l) => /^[•\-–▪●◦*]/.test(l)).length

  /* ---------------- Lisibilité et ATS ---------------- */
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)
  const phone = /(\+?\d[\d .-]{7,}\d)/.test(text)
  add({
    ok: !!email && phone,
    category: 'lisibilite',
    weight: 3,
    title: email && phone ? 'Coordonnées complètes' : !email ? 'Adresse e-mail introuvable' : 'Numéro de téléphone introuvable',
    detail: 'Votre e-mail et votre téléphone doivent apparaître en texte (pas dans une image) en haut du CV.',
  })
  if (email) {
    const unprofessional = /(love|cool|bg|sexy|princ|gamer|chou|bebe|baby|kiss|star|killer|swag|lol)/i.test(email[0])
    add({
      ok: !unprofessional,
      category: 'lisibilite',
      weight: 2,
      title: unprofessional ? 'Adresse e-mail peu professionnelle' : 'Adresse e-mail professionnelle',
      detail: 'Utilisez une adresse de type prenom.nom@… pour vos candidatures.',
    })
  }
  const linkedin = /linkedin\.com|github\.com|behance|portfolio/i.test(text)
  add({
    ok: linkedin,
    category: 'lisibilite',
    weight: 1,
    title: linkedin ? 'Lien LinkedIn ou portfolio présent' : 'Aucun lien LinkedIn ou portfolio',
    detail: 'Un profil LinkedIn à jour (ou un portfolio/GitHub) rassure le recruteur.',
  })
  const lengthOk = wordCount >= 200 && wordCount <= 900
  add({
    ok: lengthOk,
    category: 'lisibilite',
    weight: 2,
    title: `Longueur : ${wordCount} mots`,
    detail:
      wordCount < 200
        ? 'Votre CV est très court (ou en partie illisible par un ATS si c’est une image). Détaillez vos missions et réalisations.'
        : wordCount > 900
          ? 'Votre CV est long : visez une page (deux au-delà de 10 ans d’expérience). Gardez l’essentiel.'
          : 'Bonne longueur pour une lecture rapide.',
  })
  const sensitive = /(date de naissance|\bnée? le\b|(?:^|\s)âge\s*:|célibataire|\bmarié|nationalité|situation familiale|date of birth|marital status)/i.test(text)
  add({
    ok: !sensitive,
    category: 'lisibilite',
    weight: 1,
    title: sensitive ? 'Informations personnelles superflues' : 'Pas d’informations personnelles superflues',
    detail: 'L’âge, la situation familiale ou la nationalité ne sont pas nécessaires (et à éviter pour un CV canadien).',
  })
  const weird = (text.match(/[^\x00-\x7FÀ-ɏ‘-‟•–—€؀-ۿ\s]/g) ?? []).length
  add({
    ok: weird < 15,
    category: 'lisibilite',
    weight: 2,
    title: weird < 15 ? 'Texte lisible par les ATS' : 'Caractères spéciaux ou icônes nombreux',
    detail: 'Les icônes, tableaux et colonnes complexes perturbent les logiciels de recrutement. Préférez une mise en page simple.',
  })

  /* ---------------- Adéquation à l'offre ---------------- */
  let keywords: CvReport['keywords']
  if (offer.trim().length > 40) {
    const kws = extractKeywords(offer)
    const matched = kws.filter((k) => hasKeyword(n, k))
    const missing = kws.filter((k) => !matched.includes(k))
    const rate = kws.length ? Math.round((matched.length / kws.length) * 100) : 0
    keywords = { matched, missing, rate }
    add({
      ok: rate >= 60,
      category: 'offre',
      weight: 3,
      title: `${rate} % des mots-clés de l’offre retrouvés`,
      detail:
        rate >= 60
          ? 'Votre CV reprend bien le vocabulaire de l’offre.'
          : `Reprenez les termes exacts de l’offre quand ils correspondent à votre expérience : ${missing.slice(0, 6).join(', ')}.`,
    })
  }

  /* ---------------- Score ---------------- */
  const cats: Category[] = keywords ? ['structure', 'impact', 'lisibilite', 'offre'] : ['structure', 'impact', 'lisibilite']
  const categories = cats.map((id) => {
    const list = findings.filter((f) => f.category === id)
    const total = list.reduce((a, f) => a + f.weight, 0) || 1
    const got = list.filter((f) => f.ok).reduce((a, f) => a + f.weight, 0)
    // Pour l'adéquation, on note sur le taux réel
    const score = id === 'offre' && keywords ? clamp(Math.round(keywords.rate * 1.25), 0, 100) : Math.round((got / total) * 100)
    return { id, label: categoryLabels[id], score }
  })
  const weights: Record<Category, number> = { structure: 0.3, impact: 0.35, lisibilite: 0.35, offre: 0 }
  if (keywords) {
    weights.structure = 0.25
    weights.impact = 0.3
    weights.lisibilite = 0.2
    weights.offre = 0.25
  }
  const score = Math.round(categories.reduce((a, c) => a + c.score * weights[c.id], 0))
  const verdict =
    score >= 80
      ? 'Excellent CV : il est prêt à être envoyé.'
      : score >= 60
        ? 'Bon CV, quelques améliorations le rendront plus percutant.'
        : score >= 40
          ? 'CV à retravailler : suivez les recommandations prioritaires.'
          : 'CV insuffisant en l’état : reprenez sa structure et son contenu.'

  return {
    score,
    categories,
    findings: findings.sort((a, b) => Number(a.ok) - Number(b.ok) || b.weight - a.weight),
    sections: sections.map(({ label, found }) => ({ label, found })),
    stats: { words: wordCount, actionVerbs: verbsFound.length, figures: figureCount, years, bullets },
    keywords,
    verdict,
  }
}
