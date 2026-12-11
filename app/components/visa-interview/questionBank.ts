/**
 * Banque de questions de l'entretien de visa étudiant (France).
 *
 * Chaque question décrit ce qu'un agent consulaire attend :
 *  - keyPoints : les éléments d'une bonne réponse, reconnus par mots-clés ;
 *  - redFlags  : les formulations qui inquiètent un agent, avec le conseil associé ;
 *  - followUps : les questions de relance déclenchées par certains mots ;
 *  - modelAnswer : un exemple de réponse solide.
 *
 * Les mots-clés sont écrits sans accents et en minuscules. Un mot-clé reconnaît
 * aussi les mots qui commencent par lui (« financ » → financer, financement…).
 * Pour ajouter une question, copiez un bloc et adaptez-le.
 */

export type KeyPoint = {
  id: string
  /** Ce que la réponse doit contenir, affiché au candidat. */
  label: string
  keywords: string[]
  /** Importance dans la note (1 par défaut). */
  weight?: number
}

export type RedFlag = {
  keywords: string[]
  advice: string
}

export type FollowUp = {
  /** Déclenchée si la réponse contient l'un de ces mots-clés. */
  when: string[]
  questionId: string
}

export type Question = {
  id: string
  theme: Theme
  text: string
  keyPoints: KeyPoint[]
  redFlags?: RedFlag[]
  followUps?: FollowUp[]
  /** Nombre de mots en dessous duquel la réponse est jugée trop courte. */
  minWords?: number
  modelAnswer: string
  tip: string
  /** Question de relance : jamais tirée au sort, posée seulement si déclenchée. */
  followUpOnly?: boolean
}

export type Theme =
  | 'presentation'
  | 'motivation'
  | 'programme'
  | 'financement'
  | 'logement'
  | 'langue'
  | 'projet'
  | 'retour'
  | 'parcours'

export const themeLabels: Record<Theme, string> = {
  presentation: 'Présentation',
  motivation: 'Choix de la France',
  programme: 'Formation et établissement',
  financement: 'Financement',
  logement: 'Logement',
  langue: 'Niveau de langue',
  projet: 'Projet professionnel',
  retour: 'Liens avec le pays d’origine',
  parcours: 'Parcours académique',
}

/** Ordre des thèmes dans un entretien. Une question est tirée au sort par thème. */
export const interviewThemes: Theme[] = [
  'presentation',
  'parcours',
  'motivation',
  'programme',
  'financement',
  'logement',
  'langue',
  'projet',
  'retour',
]

/** Pays et grandes villes d'origine reconnus comme « retour au pays ». */
const homePlaces = [
  'mon pays', 'chez moi', 'rentrer', 'rentre', 'retour', 'pays d origine',
  'algerie', 'maroc', 'tunisie', 'senegal', 'cameroun', 'cote d ivoire', 'mali', 'liban', 'egypte',
  'alger', 'oran', 'constantine', 'annaba', 'bejaia', 'tizi ouzou', 'setif', 'blida', 'batna', 'tlemcen',
  'casablanca', 'rabat', 'marrakech', 'fes', 'tunis', 'sfax', 'sousse', 'dakar', 'abidjan', 'douala', 'yaounde', 'bamako', 'beyrouth',
]

/* ------------------------------------------------------------------ */
/* Signaux communs à toutes les réponses                               */
/* ------------------------------------------------------------------ */

export const globalRedFlags: RedFlag[] = [
  {
    keywords: ['je ne sais pas', 'aucune idee', 'je sais pas', 'pas encore reflechi', 'on verra'],
    advice: 'Évitez « je ne sais pas » ou « on verra » : l’agent attend un projet réfléchi. Préparez au moins une réponse précise.',
  },
  {
    keywords: ['rester en france', 'rester definitivement', 'ne pas rentrer', 'jamais rentrer', 'immigrer', 'nationalite francaise', 'papiers'],
    advice: 'Le visa étudiant est temporaire. Parler de rester définitivement en France peut faire refuser le visa.',
  },
  {
    keywords: ['mes parents veulent', 'mon pere veut', 'ma mere veut', 'on m a oblige', 'pas le choix'],
    advice: 'Montrez que le projet est le vôtre, pas celui de votre famille.',
  },
  {
    keywords: ['pour voir', 'pour essayer', 'au hasard', 'par hasard'],
    advice: 'Évitez de donner l’impression d’un choix improvisé ou fait au hasard.',
  },
]

/** Mots qui trahissent une réponse hésitante. */
export const hesitationWords = ['euh', 'heu', 'bah', 'ben', 'peut etre', 'je pense que', 'je crois', 'normalement', 'genre']

/* ------------------------------------------------------------------ */
/* Questions                                                           */
/* ------------------------------------------------------------------ */

export const questions: Question[] = [
  /* --------------------------- Présentation --------------------------- */
  {
    id: 'presentation-1',
    theme: 'presentation',
    text: 'Bonjour. Pouvez-vous vous présenter en quelques mots ?',
    keyPoints: [
      { id: 'identite', label: 'Votre nom et votre âge ou votre ville', keywords: ['je m appelle', 'mon nom', 'ans', 'je suis ne', 'je viens de', 'j habite', 'originaire'] },
      { id: 'etudes', label: 'Votre niveau d’études actuel', keywords: ['licence', 'master', 'bac', 'baccalaureat', 'etudiant', 'diplome', 'annee', 'universite', 'ecole', 'bts'], weight: 2 },
      { id: 'projet', label: 'Le projet qui vous amène', keywords: ['poursuivre', 'etudier en france', 'admis', 'accepte', 'inscrit', 'formation', 'programme', 'continuer mes etudes'], weight: 2 },
    ],
    minWords: 25,
    modelAnswer:
      'Je m’appelle Amina Benali, j’ai 23 ans et je viens de Béjaïa. Je suis titulaire d’une licence en informatique de l’Université de Béjaïa, obtenue avec mention. J’ai été admise en Master Informatique, parcours génie logiciel, à l’Université de Lyon 1, et c’est pour poursuivre cette formation que je demande un visa étudiant.',
    tip: 'Restez bref (30 secondes) : identité, diplôme, formation où vous êtes admis.',
  },
  {
    id: 'presentation-2',
    theme: 'presentation',
    text: 'Bonjour, installez-vous. Parlez-moi un peu de vous et de votre parcours.',
    keyPoints: [
      { id: 'identite', label: 'Qui vous êtes (nom, âge, ville)', keywords: ['je m appelle', 'mon nom', 'ans', 'je viens de', 'j habite', 'originaire'] },
      { id: 'etudes', label: 'Votre dernier diplôme', keywords: ['licence', 'master', 'bac', 'baccalaureat', 'diplome', 'obtenu', 'universite', 'ecole', 'bts'], weight: 2 },
      { id: 'projet', label: 'La formation visée en France', keywords: ['admis', 'accepte', 'inscrit', 'formation', 'programme', 'master', 'poursuivre'], weight: 2 },
    ],
    minWords: 25,
    modelAnswer:
      'Je m’appelle Karim Haddad, j’ai 24 ans et je suis d’Alger. J’ai obtenu une licence en génie civil à l’USTHB en 2024. J’ai travaillé un an comme assistant ingénieur, puis j’ai été admis en Master Génie civil à l’INSA de Toulouse pour la rentrée de septembre.',
    tip: 'Un fil clair : qui vous êtes, ce que vous avez fait, ce que vous allez faire.',
  },

  /* ---------------------------- Parcours ---------------------------- */
  {
    id: 'parcours-1',
    theme: 'parcours',
    text: 'Quel est votre parcours académique jusqu’à aujourd’hui ?',
    keyPoints: [
      { id: 'diplome', label: 'Votre dernier diplôme et l’établissement', keywords: ['licence', 'master', 'bac', 'baccalaureat', 'diplome', 'universite', 'ecole', 'institut', 'bts'], weight: 2 },
      { id: 'resultats', label: 'Vos résultats (mention, moyenne, classement)', keywords: ['mention', 'moyenne', 'major', 'classe', 'note', 'sur 20', 'reussi'] },
      { id: 'coherence', label: 'Le lien avec la formation visée', keywords: ['continuite', 'suite logique', 'logique', 'approfondir', 'specialiser', 'meme domaine', 'lien', 'coherent'], weight: 2 },
    ],
    redFlags: [
      { keywords: ['redouble', 'echoue', 'rate'], advice: 'Si vous avez redoublé, expliquez-le en une phrase et montrez ce que vous en avez tiré, sans vous justifier longuement.' },
    ],
    followUps: [{ when: ['annee blanche', 'interruption', 'arrete', 'pause', 'travaille'], questionId: 'parcours-trou' }],
    minWords: 25,
    modelAnswer:
      'J’ai obtenu mon bac sciences expérimentales en 2020 avec mention bien, puis une licence en informatique à l’Université de Béjaïa avec 14 de moyenne. Le master génie logiciel est la suite logique : il me permet d’approfondir le développement que j’ai étudié en licence et pratiqué pendant mon stage.',
    tip: 'Donnez des faits vérifiables (années, mentions) et montrez la continuité avec la formation choisie.',
  },
  {
    id: 'parcours-trou',
    theme: 'parcours',
    followUpOnly: true,
    text: 'Vous avez mentionné une interruption dans vos études. Que s’est-il passé pendant cette période ?',
    keyPoints: [
      { id: 'activite', label: 'Ce que vous avez fait pendant cette période', keywords: ['travaille', 'emploi', 'stage', 'formation', 'cours', 'projet', 'experience', 'benevol'], weight: 2 },
      { id: 'apport', label: 'Ce que cela vous a apporté pour la suite', keywords: ['appris', 'compris', 'experience', 'competence', 'confirme', 'motive', 'permis'], weight: 2 },
    ],
    minWords: 20,
    modelAnswer:
      'Après ma licence, j’ai travaillé un an comme développeur dans une PME à Alger. Cette expérience m’a confirmé que je voulais me spécialiser en architecture logicielle, et c’est ce qui m’a décidé à candidater à ce master.',
    tip: 'Une interruption n’est pas un problème si elle a servi votre projet : dites ce qu’elle vous a apporté.',
  },

  /* ---------------------------- Motivation ---------------------------- */
  {
    id: 'motivation-1',
    theme: 'motivation',
    text: 'Pourquoi avez-vous choisi la France pour vos études ?',
    keyPoints: [
      { id: 'qualite', label: 'La qualité ou la réputation de l’enseignement', keywords: ['qualite', 'reputation', 'reconnu', 'excellence', 'niveau', 'classement', 'prestig'], weight: 2 },
      { id: 'specifique', label: 'Un atout précis de la France dans votre domaine', keywords: ['secteur', 'entreprises', 'recherche', 'laboratoire', 'industrie', 'pole', 'domaine', 'specialis', 'leader'], weight: 2 },
      { id: 'langue', label: 'La langue française comme atout', keywords: ['francais', 'francophone', 'langue'] },
      { id: 'cout', label: 'Le coût raisonnable des études', keywords: ['frais', 'cout', 'abordable', 'accessible', 'public'] },
    ],
    redFlags: [
      { keywords: ['famille en france', 'mon frere', 'ma soeur', 'mon oncle', 'ma tante', 'mon cousin'], advice: 'Avoir de la famille en France n’est pas une motivation d’études. Si vous en parlez, présentez-la comme un soutien, pas comme la raison principale.' },
      { keywords: ['travailler en france', 'trouver du travail', 'gagner de l argent'], advice: 'Ne présentez pas le travail en France comme une motivation : le visa est accordé pour étudier.' },
    ],
    followUps: [{ when: ['famille', 'frere', 'soeur', 'oncle', 'tante', 'cousin'], questionId: 'famille-france' }],
    minWords: 30,
    modelAnswer:
      'J’ai choisi la France pour la qualité de ses formations en informatique, reconnues à l’international, et pour la place de Lyon dans le numérique, avec de nombreuses entreprises et laboratoires. Les études y restent accessibles dans le public, et la langue française me permet de suivre les cours sans difficulté.',
    tip: 'Citez deux ou trois raisons concrètes liées à vos études, pas à la vie en France.',
  },
  {
    id: 'motivation-2',
    theme: 'motivation',
    text: 'Pourquoi ne pas poursuivre ces études dans votre pays ?',
    keyPoints: [
      { id: 'absence', label: 'Ce que la formation française offre de plus (spécialité, équipements…)', keywords: ['n existe pas', 'pas disponible', 'specialite', 'specialis', 'equipement', 'laboratoire', 'pratique', 'stage'], weight: 2 },
      { id: 'valeur', label: 'La valeur du diplôme ou des compétences pour votre carrière', keywords: ['diplome', 'reconnu', 'international', 'valeur', 'carriere', 'employeur', 'competence', 'experience', 'former', 'projets reels'], weight: 2 },
      { id: 'retour', label: 'Le bénéfice pour votre pays à votre retour', keywords: [...homePlaces, 'apporter', 'ramener', 'contribuer'] },
    ],
    redFlags: [
      { keywords: ['rien de bon', 'nul', 'mauvais pays', 'aucun avenir', 'pas d avenir'], advice: 'Ne dénigrez pas votre pays : l’agent veut sentir que vous avez envie d’y revenir.' },
    ],
    minWords: 30,
    modelAnswer:
      'Le parcours génie logiciel avec une année en alternance n’existe pas encore dans mon université. En France, je pourrai me former sur des projets réels avec des entreprises. C’est une compétence que je veux ramener en Algérie, où les besoins en ingénieurs logiciels augmentent.',
    tip: 'Comparez sans dénigrer : ce que la France apporte en plus, et ce que vous en ferez chez vous.',
  },
  {
    id: 'famille-france',
    theme: 'motivation',
    followUpOnly: true,
    text: 'Vous avez de la famille en France ? Quel rôle aura-t-elle pendant votre séjour ?',
    keyPoints: [
      { id: 'lien', label: 'Le lien de parenté, simplement', keywords: ['frere', 'soeur', 'oncle', 'tante', 'cousin', 'cousine', 'parent'] },
      { id: 'independance', label: 'Votre autonomie (logement, budget, études)', keywords: ['autonome', 'independant', 'residence', 'crous', 'mon propre', 'seul', 'mes moyens', 'logement etudiant'], weight: 2 },
      { id: 'priorite', label: 'Le fait que vos études restent la priorité', keywords: ['etudes', 'priorite', 'formation', 'concentrer'], weight: 2 },
    ],
    minWords: 20,
    modelAnswer:
      'Mon oncle vit à Lyon et peut m’aider à mon arrivée, mais j’ai réservé une chambre en résidence étudiante et mon budget est couvert par mes parents. Mes études restent ma priorité, c’est la raison de mon séjour.',
    tip: 'Soyez transparent, mais montrez que vous serez autonome.',
  },

  /* ---------------------------- Programme ---------------------------- */
  {
    id: 'programme-1',
    theme: 'programme',
    text: 'Pourquoi avez-vous choisi cette formation et cet établissement en particulier ?',
    keyPoints: [
      { id: 'contenu', label: 'Le contenu du programme (modules, spécialité)', keywords: ['module', 'cours', 'programme', 'specialite', 'parcours', 'option', 'matiere', 'enseignement'], weight: 2 },
      { id: 'etablissement', label: 'Un atout de l’établissement (réputation, labo, partenariats)', keywords: ['reputation', 'classement', 'laboratoire', 'partenariat', 'entreprises', 'reseau', 'professeur', 'alternance', 'stage'], weight: 2 },
      { id: 'lien', label: 'Le lien avec votre parcours ou votre projet', keywords: ['parcours', 'licence', 'projet', 'objectif', 'devenir', 'metier', 'suite logique'] },
    ],
    redFlags: [
      { keywords: ['seule ecole', 'seul endroit', 'seule reponse', 'pris partout', 'n importe quelle'], advice: 'Ne laissez pas penser que c’est un choix par défaut. Expliquez ce qui vous plaît dans ce programme.' },
    ],
    minWords: 30,
    modelAnswer:
      'Le Master génie logiciel de Lyon 1 propose des modules d’architecture logicielle et de DevOps qui complètent ma licence. L’université a des partenariats avec des entreprises lyonnaises et le stage de fin d’études de six mois me permettra d’acquérir une vraie expérience. C’est exactement ce dont j’ai besoin pour devenir architecte logiciel.',
    tip: 'Citez au moins un module précis et un atout de l’établissement : cela prouve que vous vous êtes renseigné.',
  },
  {
    id: 'programme-2',
    theme: 'programme',
    text: 'Décrivez-moi le programme que vous allez suivre. Combien de temps dure-t-il ?',
    keyPoints: [
      { id: 'duree', label: 'La durée de la formation', keywords: ['ans', 'annee', 'mois', 'semestre', 'un an'], weight: 2 },
      { id: 'contenu', label: 'Les grandes matières ou modules', keywords: ['module', 'cours', 'matiere', 'specialite', 'enseignement', 'projet', 'porte sur', 'consacre', 'premiere annee', 'deuxieme annee', 'unite'], weight: 2 },
      { id: 'stage', label: 'Le stage, le mémoire ou l’alternance', keywords: ['stage', 'memoire', 'alternance', 'projet de fin', 'these', 'pfe'] },
    ],
    minWords: 25,
    modelAnswer:
      'C’est un master en deux ans. La première année porte sur l’algorithmique avancée, les bases de données et la conception logicielle. La deuxième est consacrée à l’architecture des systèmes et au DevOps, avec un stage de six mois en entreprise au dernier semestre.',
    tip: 'Connaître la durée et deux ou trois modules de votre formation est indispensable.',
  },

  /* --------------------------- Financement --------------------------- */
  {
    id: 'financement-1',
    theme: 'financement',
    text: 'Comment allez-vous financer vos études et votre séjour en France ?',
    keyPoints: [
      { id: 'source', label: 'La source du financement (parents, garant, bourse, épargne)', keywords: ['parents', 'pere', 'mere', 'garant', 'bourse', 'epargne', 'economies', 'prise en charge', 'sponsor'], weight: 2 },
      { id: 'montant', label: 'Un montant ou un budget mensuel', keywords: ['euro', 'dinar', 'dzd', 'par mois', 'mensuel', 'budget', 'somme', 'montant', '615', '7380'], weight: 2 },
      { id: 'preuve', label: 'Les justificatifs (attestation, compte bancaire)', keywords: ['attestation', 'compte', 'virement', 'releve', 'justificatif', 'banque', 'bloque', 'prise en charge'] },
    ],
    redFlags: [
      { keywords: ['je vais travailler', 'travailler pour payer', 'petits boulots', 'job etudiant pour vivre'], advice: 'Le travail étudiant est autorisé (964 h par an), mais il ne doit pas être votre source principale de financement.' },
      { keywords: ['je ne sais pas encore', 'on verra', 'je trouverai'], advice: 'Le financement doit être prévu et justifié avant le départ.' },
    ],
    followUps: [
      { when: ['garant', 'oncle', 'tante', 'frere', 'sponsor'], questionId: 'financement-garant' },
      { when: ['travaill', 'job', 'boulot'], questionId: 'financement-travail' },
    ],
    minWords: 25,
    modelAnswer:
      'Mes études sont prises en charge par mon père, qui est cadre dans une entreprise publique. Il versera 650 euros par mois sur mon compte. J’ai une attestation de prise en charge et ses relevés bancaires des six derniers mois, et le montant pour la première année est déjà disponible.',
    tip: 'Le montant minimum attendu est de 615 € par mois. Dites qui paie, combien, et comment vous le prouvez.',
  },
  {
    id: 'financement-garant',
    theme: 'financement',
    followUpOnly: true,
    text: 'Parlez-moi de votre garant. Que fait-il et quels sont ses revenus ?',
    keyPoints: [
      { id: 'identite', label: 'Qui est le garant et son lien avec vous', keywords: ['pere', 'mere', 'oncle', 'tante', 'frere', 'soeur', 'cousin'] },
      { id: 'emploi', label: 'Sa profession', keywords: ['travaille', 'profession', 'metier', 'cadre', 'ingenieur', 'commercant', 'medecin', 'fonctionnaire', 'entreprise', 'retraite', 'infirmier', 'hopital', 'enseignant', 'professeur', 'salarie', 'employe', 'gerant', 'avocat', 'chauffeur', 'agriculteur', 'pharmacien'], weight: 2 },
      { id: 'revenus', label: 'Ses revenus et les justificatifs', keywords: ['salaire', 'revenu', 'euro', 'dinar', 'par mois', 'fiche de paie', 'releve', 'attestation'], weight: 2 },
    ],
    minWords: 20,
    modelAnswer:
      'Mon garant est mon oncle, qui vit à Marseille. Il est infirmier à l’hôpital et gagne environ 2 400 euros nets par mois. Il a signé une attestation d’hébergement et de prise en charge, et j’ai joint ses trois dernières fiches de paie et son avis d’imposition.',
    tip: 'Connaissez la profession et les revenus approximatifs de votre garant.',
  },
  {
    id: 'financement-travail',
    theme: 'financement',
    followUpOnly: true,
    text: 'Vous parlez de travailler. Comment comptez-vous concilier travail et études ?',
    keyPoints: [
      { id: 'secondaire', label: 'Le travail reste un complément, pas la source principale', keywords: ['complement', 'secondaire', 'en plus', 'argent de poche', 'pas necessaire', 'si besoin', 'deja assure', 'assure par', 'quelques heures', 'vacances'], weight: 2 },
      { id: 'limite', label: 'La limite légale (964 h/an, environ 20 h/semaine)', keywords: ['964', '20 heures', '20 h', 'mi temps', 'limite', 'autorise', 'legal'] },
      { id: 'priorite', label: 'La priorité donnée aux études', keywords: ['priorite', 'etudes d abord', 'concentrer', 'reussir', 'resultats'], weight: 2 },
    ],
    minWords: 20,
    modelAnswer:
      'Mon financement est déjà assuré par mes parents. Si je travaille, ce sera quelques heures par semaine pendant les vacances, dans la limite des 964 heures autorisées par an. Ma priorité reste de réussir mon master.',
    tip: 'Rassurez l’agent : le travail est un complément, vos études passent avant.',
  },

  /* ----------------------------- Logement ----------------------------- */
  {
    id: 'logement-1',
    theme: 'logement',
    text: 'Où allez-vous loger en France ?',
    keyPoints: [
      { id: 'type', label: 'Le type de logement (résidence, location, famille)', keywords: ['residence', 'crous', 'studio', 'appartement', 'colocation', 'chambre', 'heberge', 'location'], weight: 2 },
      { id: 'lieu', label: 'La ville ou le quartier', keywords: ['lyon', 'paris', 'toulouse', 'marseille', 'lille', 'bordeaux', 'nantes', 'montpellier', 'grenoble', 'strasbourg', 'rennes', 'quartier', 'pres de', 'proche'] },
      { id: 'preuve', label: 'Une preuve (réservation, attestation d’hébergement)', keywords: ['reservation', 'reserve', 'attestation', 'contrat', 'bail', 'confirme'], weight: 2 },
      { id: 'cout', label: 'Le loyer prévu', keywords: ['loyer', 'euro', 'par mois', 'apl', 'caf'] },
    ],
    redFlags: [
      { keywords: ['je chercherai', 'je trouverai sur place', 'pas encore cherche', 'pas de logement'], advice: 'Arriver sans logement inquiète l’agent : réservez au moins un logement temporaire avant l’entretien.' },
    ],
    minWords: 20,
    modelAnswer:
      'J’ai réservé une chambre de 18 m² dans une résidence étudiante à Villeurbanne, à dix minutes du campus de la Doua. Le loyer est de 420 euros par mois, et je pourrai demander l’aide au logement de la CAF. J’ai la confirmation de réservation dans mon dossier.',
    tip: 'Un logement réservé, avec l’adresse et le loyer, est un vrai plus pour votre dossier.',
  },

  /* ------------------------------ Langue ------------------------------ */
  {
    id: 'langue-1',
    theme: 'langue',
    text: 'Quel est votre niveau de français ? Avez-vous passé un test de langue ?',
    keyPoints: [
      { id: 'test', label: 'Le test passé (TCF, DELF, DALF, TEF)', keywords: ['tcf', 'delf', 'dalf', 'tef', 'test', 'examen'], weight: 2 },
      { id: 'niveau', label: 'Le niveau obtenu (B2, C1…)', keywords: ['b1', 'b2', 'c1', 'c2', 'niveau', 'score', 'points'], weight: 2 },
      { id: 'pratique', label: 'Votre pratique du français (études, travail)', keywords: ['etudes en francais', 'cours en francais', 'parle', 'pratique', 'lecture', 'quotidien', 'enseignement'] },
    ],
    redFlags: [
      { keywords: ['pas de test', 'pas passe', 'niveau faible', 'je parle mal'], advice: 'Pour un programme en français, un niveau B2 est généralement attendu. Préparez le TCF ou le DELF.' },
    ],
    minWords: 15,
    modelAnswer:
      'J’ai passé le TCF tout public en mars et obtenu le niveau C1. J’ai fait toute ma licence en français, et je lis régulièrement des articles techniques en français et en anglais.',
    tip: 'Donnez le nom du test, la date et le niveau exact.',
  },

  /* ------------------------------ Projet ------------------------------ */
  {
    id: 'projet-1',
    theme: 'projet',
    text: 'Quels sont vos projets professionnels après vos études ?',
    keyPoints: [
      { id: 'metier', label: 'Un métier ou un poste précis', keywords: ['devenir', 'metier', 'poste', 'ingenieur', 'chef', 'responsable', 'consultant', 'chercheur', 'enseignant', 'medecin', 'architecte', 'developpeur', 'analyste', 'manager'], weight: 2 },
      { id: 'pays', label: 'Le pays où vous comptez travailler (votre pays)', keywords: homePlaces, weight: 2 },
      { id: 'secteur', label: 'Le secteur ou les entreprises visées', keywords: ['entreprise', 'secteur', 'societe', 'groupe', 'startup', 'banque', 'hopital', 'industrie', 'ministere'] },
      { id: 'etapes', label: 'Les étapes (expérience, création d’entreprise…)', keywords: ['experience', 'd abord', 'ensuite', 'puis', 'creer', 'lancer', 'objectif', 'ans'] },
    ],
    redFlags: [
      { keywords: ['travailler en france', 'rester en france', 'carriere en france', 'faire ma vie en france'], advice: 'Si vous envisagez une première expérience en France, présentez-la comme temporaire et liée à un retour au pays.' },
    ],
    minWords: 30,
    modelAnswer:
      'Je veux devenir architecte logiciel. Après mon master, je compte rentrer en Algérie pour rejoindre une entreprise de services numériques, puis, dans cinq ans, créer ma propre société de conseil pour accompagner les PME dans leur transformation numérique.',
    tip: 'Un projet précis et tourné vers votre pays rassure l’agent sur votre retour.',
  },
  {
    id: 'projet-2',
    theme: 'projet',
    text: 'Où vous voyez-vous dans cinq ans ?',
    keyPoints: [
      { id: 'metier', label: 'Le poste que vous occuperez', keywords: ['poste', 'ingenieur', 'chef', 'responsable', 'manager', 'consultant', 'directeur', 'metier', 'travailler comme'], weight: 2 },
      { id: 'pays', label: 'Dans votre pays', keywords: homePlaces, weight: 2 },
      { id: 'lien', label: 'Le lien avec la formation suivie', keywords: ['grace a', 'master', 'formation', 'diplome', 'competences', 'appris'] },
    ],
    minWords: 25,
    modelAnswer:
      'Dans cinq ans, je me vois cheffe de projet dans une entreprise de logiciels à Alger, grâce aux compétences en gestion de projet et en architecture que j’aurai acquises pendant mon master.',
    tip: 'Projetez-vous concrètement : un poste, une ville, et ce que la formation vous aura apporté.',
  },

  /* ------------------------------ Retour ------------------------------ */
  {
    id: 'retour-1',
    theme: 'retour',
    text: 'Qu’est-ce qui vous garantit que vous rentrerez dans votre pays après vos études ?',
    keyPoints: [
      { id: 'famille', label: 'Vos attaches familiales', keywords: ['famille', 'parents', 'pere', 'mere', 'freres', 'soeurs', 'fiance', 'mari', 'femme', 'enfant'], weight: 2 },
      { id: 'pro', label: 'Une opportunité professionnelle au pays', keywords: ['emploi', 'travail', 'entreprise', 'poste', 'offre', 'promesse', 'opportunite', 'marche', 'besoin'], weight: 2 },
      { id: 'biens', label: 'D’autres attaches (biens, engagements)', keywords: ['maison', 'appartement', 'terrain', 'projet', 'engagement', 'association', 'bourse'] },
    ],
    redFlags: [
      { keywords: ['rien ne me retient', 'rien ne me garantit', 'je ne sais pas si je rentre', 'ca depend'], advice: 'C’est la question décisive : montrez des attaches concrètes avec votre pays.' },
    ],
    minWords: 25,
    modelAnswer:
      'Toute ma famille vit en Algérie, et je suis très proche de mes parents. Mon ancien employeur m’a confirmé qu’il souhaitait me reprendre avec un poste d’ingénieur à mon retour, et mon projet d’entreprise est pensé pour le marché algérien, où la demande en solutions numériques est forte.',
    tip: 'Donnez au moins deux attaches concrètes : famille, emploi, projet au pays.',
  },
]

export const questionById = Object.fromEntries(questions.map((q) => [q.id, q])) as Record<string, Question>
