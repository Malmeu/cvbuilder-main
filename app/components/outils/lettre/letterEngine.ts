/**
 * Générateur de lettres de motivation sans IA externe : la lettre est assemblée
 * à partir de formulations rédigées à l'avance (structure « vous, moi, nous »),
 * personnalisées avec les informations du candidat. Plusieurs variantes par
 * paragraphe permettent d'obtenir une nouvelle version d'un clic.
 */
import { normalize, pick, words } from '@/lib/coach/text'

export type LetterLang = 'fr' | 'en'
export type LetterType = 'offre' | 'spontanee' | 'stage' | 'etudes'
export type Experience = 'debutant' | 'junior' | 'confirme' | 'senior'
export type Tone = 'classique' | 'dynamique'
export type Gender = 'f' | 'm'

export type SectorId =
  | 'informatique'
  | 'commerce'
  | 'marketing'
  | 'finance'
  | 'sante'
  | 'ingenierie'
  | 'hotellerie'
  | 'enseignement'
  | 'logistique'
  | 'rh'
  | 'administratif'
  | 'autre'

export type LetterInput = {
  lang: LetterLang
  type: LetterType
  tone: Tone
  gender: Gender
  experience: Experience
  sector: SectorId
  fullName: string
  email: string
  phone: string
  city: string
  company: string
  recipient: string
  position: string
  diploma: string
  lastJob: string
  achievement: string
  skills: string
  qualities: string[]
  whyCompany: string
}

type Sector = {
  fr: { label: string; field: string; value: string; skills: string[] }
  en: { label: string; field: string; value: string; skills: string[] }
}

export const sectors: Record<SectorId, Sector> = {
  informatique: {
    fr: { label: 'Informatique et numérique', field: 'du numérique', value: 'concevoir des solutions fiables, maintenables et utiles aux utilisateurs', skills: ['JavaScript', 'Python', 'SQL', 'Git', 'méthodes agiles'] },
    en: { label: 'IT and digital', field: 'technology', value: 'build reliable, maintainable solutions that genuinely help users', skills: ['JavaScript', 'Python', 'SQL', 'Git', 'Agile methods'] },
  },
  commerce: {
    fr: { label: 'Commerce et vente', field: 'du commerce', value: 'développer le chiffre d’affaires tout en fidélisant une clientèle exigeante', skills: ['prospection', 'négociation', 'relation client', 'CRM'] },
    en: { label: 'Sales and retail', field: 'sales', value: 'grow revenue while building lasting customer loyalty', skills: ['prospecting', 'negotiation', 'customer relations', 'CRM'] },
  },
  marketing: {
    fr: { label: 'Marketing et communication', field: 'du marketing', value: 'créer des campagnes qui renforcent la notoriété de la marque et génèrent des résultats mesurables', skills: ['réseaux sociaux', 'stratégie de contenu', 'Google Analytics', 'Canva'] },
    en: { label: 'Marketing and communication', field: 'marketing', value: 'create campaigns that strengthen the brand and deliver measurable results', skills: ['social media', 'content strategy', 'Google Analytics', 'Canva'] },
  },
  finance: {
    fr: { label: 'Finance et comptabilité', field: 'de la finance', value: 'garantir la fiabilité des comptes et éclairer les décisions de gestion', skills: ['comptabilité générale', 'Excel avancé', 'contrôle de gestion', 'fiscalité'] },
    en: { label: 'Finance and accounting', field: 'finance', value: 'ensure accurate accounts and support sound business decisions', skills: ['general accounting', 'advanced Excel', 'management control', 'tax'] },
  },
  sante: {
    fr: { label: 'Santé et social', field: 'de la santé', value: 'offrir une prise en charge de qualité, humaine et rigoureuse', skills: ['soins', 'écoute', 'protocoles d’hygiène', 'travail en équipe pluridisciplinaire'] },
    en: { label: 'Health and social care', field: 'healthcare', value: 'provide high-quality, compassionate and rigorous care', skills: ['patient care', 'active listening', 'hygiene protocols', 'multidisciplinary teamwork'] },
  },
  ingenierie: {
    fr: { label: 'Ingénierie, industrie et BTP', field: 'de l’ingénierie', value: 'mener des projets techniques dans le respect des délais, des coûts et de la sécurité', skills: ['AutoCAD', 'gestion de projet', 'normes de sécurité', 'lecture de plans'] },
    en: { label: 'Engineering and construction', field: 'engineering', value: 'deliver technical projects on time, on budget and safely', skills: ['AutoCAD', 'project management', 'safety standards', 'technical drawings'] },
  },
  hotellerie: {
    fr: { label: 'Hôtellerie, restauration et tourisme', field: 'de l’hôtellerie', value: 'offrir à chaque client une expérience irréprochable', skills: ['accueil', 'service en salle', 'langues étrangères', 'gestion des réservations'] },
    en: { label: 'Hospitality and tourism', field: 'hospitality', value: 'give every guest an outstanding experience', skills: ['guest relations', 'table service', 'foreign languages', 'booking systems'] },
  },
  enseignement: {
    fr: { label: 'Enseignement et formation', field: 'de l’enseignement', value: 'transmettre avec clarté et faire progresser chaque apprenant', skills: ['pédagogie', 'préparation de cours', 'évaluation', 'outils numériques éducatifs'] },
    en: { label: 'Education and training', field: 'education', value: 'teach clearly and help every learner progress', skills: ['teaching', 'lesson planning', 'assessment', 'digital learning tools'] },
  },
  logistique: {
    fr: { label: 'Transport et logistique', field: 'de la logistique', value: 'optimiser les flux pour livrer juste à temps, au meilleur coût', skills: ['gestion des stocks', 'ERP', 'planification', 'Incoterms'] },
    en: { label: 'Transport and logistics', field: 'logistics', value: 'optimise flows to deliver on time at the best cost', skills: ['inventory management', 'ERP', 'planning', 'Incoterms'] },
  },
  rh: {
    fr: { label: 'Ressources humaines', field: 'des ressources humaines', value: 'attirer, accompagner et fidéliser les talents', skills: ['recrutement', 'droit du travail', 'paie', 'entretiens annuels'] },
    en: { label: 'Human resources', field: 'HR', value: 'attract, support and retain talent', skills: ['recruitment', 'employment law', 'payroll', 'performance reviews'] },
  },
  administratif: {
    fr: { label: 'Administratif et assistanat', field: 'de l’assistanat', value: 'assurer une organisation sans faille et un suivi rigoureux des dossiers', skills: ['Pack Office', 'gestion d’agenda', 'rédaction de courriers', 'classement'] },
    en: { label: 'Administration and office support', field: 'office administration', value: 'keep operations organised and files rigorously followed up', skills: ['Microsoft Office', 'diary management', 'business writing', 'filing'] },
  },
  autre: {
    fr: { label: 'Autre secteur', field: 'de votre secteur', value: 'contribuer concrètement à la réussite de vos projets', skills: [] },
    en: { label: 'Other sector', field: 'your sector', value: 'make a concrete contribution to the success of your projects', skills: [] },
  },
}

export const qualityOptions: { fr: string; en: string }[] = [
  { fr: 'rigoureux(se)', en: 'rigorous' },
  { fr: 'autonome', en: 'independent' },
  { fr: 'organisé(e)', en: 'organised' },
  { fr: 'curieux(se)', en: 'curious' },
  { fr: 'force de proposition', en: 'proactive' },
  { fr: 'à l’écoute', en: 'a good listener' },
  { fr: 'adaptable', en: 'adaptable' },
  { fr: 'persévérant(e)', en: 'persistent' },
  { fr: 'doté(e) d’un bon esprit d’équipe', en: 'a strong team player' },
  { fr: 'réactif(ve)', en: 'responsive' },
  { fr: 'créatif(ve)', en: 'creative' },
  { fr: 'diplomate', en: 'tactful' },
]

const list = (items: string[], lang: LetterLang) => {
  const clean = items.map((s) => s.trim()).filter(Boolean)
  if (clean.length <= 1) return clean.join('')
  const and = lang === 'fr' ? ' et ' : ' and '
  return clean.slice(0, -1).join(', ') + and + clean[clean.length - 1]
}

const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s)
const stripDot = (s: string) => s.trim().replace(/[.!\s]+$/, '')

/** Paragraphes rédigés pour chaque langue. Chaque fonction renvoie plusieurs variantes. */
function paragraphs(i: LetterInput) {
  const s = sectors[i.sector][i.lang]
  const company = i.company.trim() || (i.lang === 'fr' ? 'votre entreprise' : 'your company')
  const position = i.position.trim() || (i.lang === 'fr' ? 'ce poste' : 'this position')
  const skills = i.skills.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)
  const skillList = list(skills.length ? skills.slice(0, 4) : s.skills.slice(0, 3), i.lang)
  const qualities = i.qualities.map((q) => qualityOptions.find((o) => o.fr === q)?.[i.lang] ?? q)
  const qualityList = list(qualities.slice(0, 3), i.lang)
  const why = stripDot(i.whyCompany)
  const achievement = stripDot(i.achievement)
  const lastJob = stripDot(i.lastJob)
  const diploma = stripDot(i.diploma)
  const dyn = i.tone === 'dynamique'

  if (i.lang === 'fr') {
    const objet =
      i.type === 'offre'
        ? `Objet : Candidature au poste de ${position}`
        : i.type === 'spontanee'
          ? `Objet : Candidature spontanée – ${position}`
          : i.type === 'stage'
            ? `Objet : Candidature pour un stage / une alternance – ${position}`
            : `Objet : Candidature à la formation ${position}`

    const hook: string[] =
      i.type === 'etudes'
        ? [
            `Titulaire ${diploma ? `d’un ${diploma}` : 'd’un diplôme dans ce domaine'}, je souhaite intégrer la formation ${position} proposée par ${company}, qui correspond précisément à mon projet professionnel.`,
            `Passionné(e) par le domaine ${s.field}, j’ai l’honneur de vous présenter ma candidature à la formation ${position} de ${company}.`,
          ]
        : i.type === 'offre'
          ? dyn
            ? [
                `Votre offre pour le poste de ${position} a immédiatement retenu mon attention : elle rejoint exactement ce que je sais faire et ce que je veux construire.`,
                `${s.value.charAt(0).toUpperCase() + s.value.slice(1)} : c’est ce qui me motive chaque jour, et c’est pourquoi le poste de ${position} chez ${company} m’intéresse vivement.`,
              ]
            : [
                `Je vous adresse ma candidature au poste de ${position} au sein de ${company}, dont l’offre a retenu toute mon attention.`,
                `C’est avec un vif intérêt que j’ai pris connaissance de votre offre pour le poste de ${position}, et je souhaite vous proposer ma candidature.`,
              ]
          : i.type === 'spontanee'
            ? [
                `Je me permets de vous adresser ma candidature spontanée pour un poste de ${position} au sein de ${company}.`,
                `Désireux(se) de mettre mes compétences au service de ${company}, je vous propose ma candidature spontanée pour un poste de ${position}.`,
              ]
            : [
                `Actuellement ${diploma ? `en ${diploma}` : 'en formation'}, je recherche un stage ou une alternance en tant que ${position}, et ${company} est l’entreprise dans laquelle je souhaite réaliser cette expérience.`,
                `Afin de compléter ma formation${diploma ? ` en ${diploma}` : ''}, je souhaite effectuer un stage ou une alternance au poste de ${position} au sein de ${company}.`,
              ]

    const you: string[] = why
      ? [
          `Ce qui m’attire chez ${company}, c’est ${lowerFirst(why)}. Rejoindre vos équipes me permettrait de contribuer à cette dynamique.`,
          `J’ai été particulièrement sensible à ${lowerFirst(why)}. C’est dans ce type d’environnement que je souhaite m’investir pleinement.`,
        ]
      : i.type === 'etudes'
        ? [
            `La qualité de l’enseignement de ${company}, l’équilibre entre théorie et pratique et les liens avec le monde professionnel font de cette formation la suite logique de mon parcours.`,
          ]
        : [
            `${company === 'votre entreprise' ? 'Votre entreprise' : company} est reconnue dans le secteur ${s.field} pour son exigence et sa capacité à innover. Rejoindre vos équipes représenterait pour moi une réelle opportunité de m’investir sur des projets concrets.`,
            `Acteur reconnu du secteur ${s.field}, ${company} partage ma conviction qu’il faut ${s.value}.`,
          ]

    const expIntro: Record<Experience, string> = {
      debutant: diploma ? `Récemment diplômé(e) ${/^(d|de|du|des)\b/i.test(diploma) ? diploma : `d’un ${diploma}`}, j’ai acquis de solides bases` : 'Au cours de ma formation, j’ai acquis de solides bases',
      junior: 'Fort(e) d’une première expérience professionnelle réussie, j’ai développé des compétences opérationnelles',
      confirme: 'Avec plus de trois ans d’expérience, j’ai consolidé une expertise reconnue',
      senior: 'Fort(e) de plus de sept années d’expérience, j’ai acquis une vision globale et une expertise confirmée',
    }
    const me: string[] = [
      `${expIntro[i.experience]} ${i.sector === 'autre' ? 'dans mon domaine' : `dans le domaine ${s.field}`}${skillList ? `, notamment en ${skillList}` : ''}.${lastJob ? ` En tant que ${lastJob}, j’ai appris à travailler avec méthode et à respecter des objectifs exigeants.` : ''}${achievement ? ` J’ai notamment ${lowerFirst(achievement)}.` : ''}`,
      `${lastJob ? `Lors de mon expérience de ${lastJob}, ` : `${expIntro[i.experience]}. `}${lastJob ? 'j’ai' : 'J’ai'} pu mettre en pratique mes compétences${skillList ? ` en ${skillList}` : ''}.${achievement ? ` Parmi mes réalisations, j’ai ${lowerFirst(achievement)}, ce qui témoigne de mon sens des résultats.` : ''}`,
    ]

    const us: string[] = [
      `${qualityList ? `De nature ${qualityList}, je` : 'Je'} suis convaincu(e) de pouvoir apporter à ${company} une contribution rapide et concrète. Mon objectif : ${s.value}.`,
      `Je souhaite mettre au service de vos équipes ${qualityList ? `mes qualités : je suis ${qualityList}` : 'mon énergie et ma rigueur'}. Je suis prêt(e) à m’investir pleinement pour ${s.value}.`,
    ]

    const close: string[] = [
      `Je serais ravi(e) de vous exposer plus en détail mes motivations lors d’un entretien. Je reste à votre disposition pour toute information complémentaire.`,
      `Je me tiens à votre disposition pour un entretien, à votre convenance, afin de vous convaincre de ma motivation.`,
    ]
    const polite = [
      `Je vous prie d’agréer, ${i.recipient.trim() || 'Madame, Monsieur'}, l’expression de mes salutations distinguées.`,
      `Dans l’attente de votre retour, je vous prie de recevoir, ${i.recipient.trim() || 'Madame, Monsieur'}, mes sincères salutations.`,
    ]
    return { objet: [objet], greeting: [`${i.recipient.trim() || 'Madame, Monsieur'},`], hook, you, me, us, close, polite }
  }

  // Anglais
  const subject =
    i.type === 'offre'
      ? `Re: Application for the position of ${position}`
      : i.type === 'spontanee'
        ? `Re: Speculative application – ${position}`
        : i.type === 'stage'
          ? `Re: Internship application – ${position}`
          : `Re: Application to the ${position} programme`
  const hook: string[] =
    i.type === 'etudes'
      ? [
          `Holding ${diploma ? `a ${diploma}` : 'a degree in this field'}, I am applying to the ${position} programme at ${company}, which matches my career plans precisely.`,
          `Passionate about ${s.field}, I am delighted to submit my application to the ${position} programme at ${company}.`,
        ]
      : i.type === 'offre'
        ? dyn
          ? [
              `Your opening for a ${position} caught my attention straight away: it matches exactly what I do well and what I want to build.`,
              `My goal is to ${s.value} — which is why the ${position} role at ${company} appeals to me so strongly.`,
            ]
          : [
              `I am writing to apply for the position of ${position} at ${company}, which I read about with great interest.`,
              `I would like to submit my application for the ${position} role at ${company}.`,
            ]
        : i.type === 'spontanee'
          ? [`I am writing to express my interest in a ${position} position at ${company}.`, `I would welcome the opportunity to put my skills to work at ${company} as a ${position}.`]
          : [
              `I am currently studying${diploma ? ` for a ${diploma}` : ''} and looking for an internship or work-study placement as a ${position}; ${company} is where I would most like to gain this experience.`,
            ]
  const you: string[] = why
    ? [`What draws me to ${company} is ${lowerFirst(why)}. Joining your team would allow me to contribute to that momentum.`]
    : i.type === 'etudes'
      ? [`The quality of teaching at ${company}, its balance between theory and practice and its links with industry make this programme the natural next step in my studies.`]
      : [`${company === 'your company' ? 'Your company' : company} is known in ${s.field} for its high standards and its ability to innovate, and joining your team would be a genuine opportunity for me.`]
  const expIntro: Record<Experience, string> = {
    debutant: `As a recent graduate${diploma ? ` with a ${diploma}` : ''}, I have built solid foundations`,
    junior: 'With one to three years of experience, I have developed practical skills',
    confirme: 'With more than three years of experience, I have built recognised expertise',
    senior: 'With over seven years of experience, I bring a broad perspective and proven expertise',
  }
  const me: string[] = [
    `${expIntro[i.experience]} in ${s.field}${skillList ? `, particularly in ${skillList}` : ''}.${lastJob ? ` As a ${lastJob}, I learned to work methodically and to meet demanding targets.` : ''}${achievement ? ` Notably, I ${lowerFirst(achievement)}.` : ''}`,
  ]
  const us: string[] = [
    `${qualityList ? `Being ${qualityList}, I` : 'I'} am confident I can make a quick and tangible contribution to ${company}, helping to ${s.value}.`,
  ]
  const close = [`I would be delighted to discuss my application with you at an interview. Thank you for your time and consideration.`]
  const polite = [`Yours faithfully,`, `Yours sincerely,`]
  return { objet: [subject], greeting: [`${i.recipient.trim() || 'Dear Sir or Madam'},`], hook, you, me, us, close, polite }
}

/** Accorde les formes « prêt(e) », « rigoureux(se) », « réactif(ve) » selon le genre choisi. */
export function genderize(text: string, gender: Gender): string {
  return text.replace(/([A-Za-zÀ-ÿ’]+)\((e|se|ve|le)\)/g, (_, word: string, suffix: string) => {
    if (gender === 'm') return word
    if (suffix === 'e') return word + 'e'
    if (suffix === 'se') return word.replace(/x$/, '') + 'se'
    if (suffix === 've') return word.replace(/f$/, '') + 've'
    return word + 'le'
  })
}

export function generateLetter(input: LetterInput, seed: number): string {
  const p = paragraphs(input)
  const date = new Date().toLocaleDateString(input.lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const header = [input.fullName, input.city, input.phone, input.email].map((x) => x.trim()).filter(Boolean).join('\n')
  const recipientBlock = [input.recipient.trim() && !/^(madame|monsieur|dear)/i.test(input.recipient.trim()) ? input.recipient.trim() : '', input.company.trim()]
    .filter(Boolean)
    .join('\n')
  const place = input.city.trim() ? (input.lang === 'fr' ? `${input.city.trim()}, le ${date}` : `${input.city.trim()}, ${date}`) : date

  const body = [
    pick(p.hook, seed),
    pick(p.you, seed + 1),
    pick(p.me, seed + 2),
    pick(p.us, seed + 3),
    pick(p.close, seed + 4) + (input.lang === 'fr' ? ` ${pick(p.polite, seed + 5)}` : ''),
  ]

  const letter = [
    header,
    recipientBlock,
    place,
    pick(p.objet, seed),
    pick(p.greeting, seed),
    ...body,
    input.lang === 'en' ? pick(p.polite, seed + 5) : '',
    input.fullName.trim(),
  ]
    .filter((b) => b && b.trim())
    .join('\n\n')
  return input.lang === 'fr' ? genderize(letter, input.gender) : letter
}

/* ------------------------------------------------------------------ */
/* Relecture de la lettre                                              */
/* ------------------------------------------------------------------ */

export type Check = { ok: boolean; label: string; advice?: string }

export function reviewLetter(letter: string, input: LetterInput): { score: number; checks: Check[] } {
  const n = normalize(letter)
  const count = words(letter).length
  const fr = input.lang === 'fr'
  const checks: Check[] = [
    {
      ok: count >= 200 && count <= 420,
      label: fr ? `Longueur : ${count} mots` : `Length: ${count} words`,
      advice: fr ? 'Une lettre efficace tient sur une page : entre 200 et 400 mots.' : 'An effective letter fits on one page: 200–400 words.',
    },
    {
      ok: !!input.company.trim() && n.includes(normalize(input.company)),
      label: fr ? 'Entreprise citée nommément' : 'Company named explicitly',
      advice: fr ? 'Indiquez le nom de l’entreprise : une lettre générique se repère tout de suite.' : 'Name the company: generic letters are spotted immediately.',
    },
    {
      ok: !!input.whyCompany.trim(),
      label: fr ? 'Motivation propre à l’entreprise' : 'Company-specific motivation',
      advice: fr ? 'Expliquez ce qui vous attire chez eux (un projet, une valeur, un produit).' : 'Explain what attracts you to them (a project, a value, a product).',
    },
    {
      ok: /\d/.test(input.achievement),
      label: fr ? 'Réalisation chiffrée' : 'Quantified achievement',
      advice: fr ? 'Ajoutez un résultat chiffré (ex. : « augmenté les ventes de 15 % »).' : 'Add a quantified result (e.g. “increased sales by 15%”).',
    },
    {
      ok: input.skills.split(/[,;\n]/).filter((s) => s.trim()).length >= 2,
      label: fr ? 'Compétences en lien avec le poste' : 'Job-relevant skills',
      advice: fr ? 'Citez au moins deux compétences demandées dans l’offre.' : 'Mention at least two skills listed in the job advert.',
    },
    {
      ok: !!input.email.trim() || !!input.phone.trim(),
      label: fr ? 'Coordonnées présentes' : 'Contact details included',
      advice: fr ? 'Ajoutez votre e-mail ou votre téléphone en en-tête.' : 'Add your email or phone number in the header.',
    },
  ]
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100)
  return { score, checks }
}

/** Devine le secteur à partir de l'intitulé du poste (modifiable ensuite). */
const sectorHints: [SectorId, string[]][] = [
  ['informatique', ['developpeu', 'developer', 'informati', 'devops', 'data', 'logiciel', 'software', 'web', 'reseau', 'cyber', 'ingenieur logiciel', 'it ', 'full stack', 'front', 'back end', 'backend', 'frontend', 'systeme', 'cloud', 'ux', 'ui ']],
  ['finance', ['compta', 'financ', 'audit', 'controleur', 'tresor', 'fiscal', 'banque', 'bancaire', 'assurance', 'accountant', 'analyste financier', 'paie']],
  ['logistique', ['logisti', 'magasinier', 'cariste', 'chauffeur', 'transport', 'supply', 'approvision', 'achat', 'acheteur', 'preparateur de commandes']],
  ['commerce', ['commercial', 'vente', 'vendeu', 'sales', 'business developer', 'caissier', 'magasin', 'conseiller client', 'chef de rayon', 'account manager']],
  ['marketing', ['marketing', 'communication', 'community', 'brand', 'seo', 'contenu', 'content', 'graphiste', 'designer', 'journalis', 'publicite']],
  ['sante', ['infirmi', 'medecin', 'aide soignant', 'pharmac', 'sante', 'kine', 'sage femme', 'nurse', 'dentiste', 'educateur specialise', 'travailleur social']],
  ['ingenierie', ['ingenieur', 'technicien', 'chantier', 'btp', 'genie civil', 'mecani', 'electri', 'maintenance', 'production', 'qualite', 'hse', 'architecte', 'conducteur de travaux', 'soudeur']],
  ['hotellerie', ['hotel', 'serveu', 'cuisin', 'chef de partie', 'receptionni', 'barista', 'restaura', 'touris', 'barman', 'patissier']],
  ['enseignement', ['enseignant', 'professeur', 'formateur', 'teacher', 'instituteur', 'educat', 'tuteur']],
  ['rh', ['ressources humaines', 'rh', 'recrut', 'talent', 'hr ', 'charge de formation']],
  ['administratif', ['assistant', 'secretaire', 'administratif', 'office manager', 'accueil', 'standardiste', 'gestionnaire']],
]

export function guessSector(position: string): SectorId | null {
  const n = ` ${normalize(position)} `
  for (const [id, hints] of sectorHints) if (hints.some((h) => n.includes(` ${normalize(h)}`) || n.includes(normalize(h)) && h.length > 5)) return id
  return null
}
