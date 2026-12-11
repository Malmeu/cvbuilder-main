/**
 * Banque de questions d'entretien d'embauche : questions générales,
 * comportementales et propres à chaque secteur, avec les points attendus
 * par le recruteur pour corriger les réponses sans IA externe.
 */
import type { KeyPoint, RedFlag } from '@/lib/coach/text'
import type { SectorId } from '../lettre/letterEngine'

export type JobCategory = 'classique' | 'motivation' | 'comportementale' | 'piege' | 'metier'

export type JobQuestion = {
  id: string
  category: JobCategory
  text: string
  intent: string // ce que le recruteur cherche à savoir
  tip: string
  model: string // réponse modèle ({poste}, {entreprise})
  keyPoints: KeyPoint[]
  redFlags?: RedFlag[]
  minWords?: number
  sectors?: SectorId[]
}

export const categoryLabels: Record<JobCategory, string> = {
  classique: 'Incontournables',
  motivation: 'Motivation',
  comportementale: 'Mises en situation',
  piege: 'Questions pièges',
  metier: 'Questions métier',
}

const negative: RedFlag = {
  keywords: ['nul', 'incompetent', 'je deteste', 'horrible', 'mon chef etait', 'ils sont nuls', 'pourri'],
  advice: 'Ne critiquez jamais un ancien employeur ou collègue : restez factuel et positif.',
}
const vague: RedFlag = {
  keywords: ['je ne sais pas', 'aucune idee', 'n importe', 'peu importe', 'on verra'],
  advice: 'Évitez les réponses vagues : le recruteur attend une position claire.',
}

const common: JobQuestion[] = [
  {
    id: 'presentez-vous',
    category: 'classique',
    text: 'Présentez-vous.',
    intent: 'Votre capacité à synthétiser votre parcours et à le relier au poste, en 2 minutes.',
    tip: 'Suivez le fil présent → passé → futur : qui vous êtes aujourd’hui, ce que vous avez fait de marquant, pourquoi ce poste est la suite logique.',
    model:
      "Je suis diplômé d’une licence en gestion et j’ai trois ans d’expérience en tant qu’assistant commercial. Dans mon dernier poste, j’ai géré un portefeuille de 80 clients et contribué à une hausse de 12 % des ventes. J’ai développé une vraie aisance dans la relation client et le suivi des dossiers. Aujourd’hui, je souhaite évoluer vers un poste de {poste}, et {entreprise} m’attire par sa croissance et sa culture du service.",
    keyPoints: [
      { label: 'Formation ou situation actuelle', keywords: ['diplome', 'licence', 'master', 'bac', 'formation', 'etudes', 'actuellement', 'aujourd hui', 'je suis'] },
      { label: 'Expérience marquante', keywords: ['experience', 'poste', 'stage', 'travaille', 'j ai occupe', 'mission', 'entreprise', 'ans'] , weight: 1.5 },
      { label: 'Compétences ou réalisation', keywords: ['competence', 'gere', 'realise', 'developpe', 'reussi', 'contribue', 'maitrise', 'resultat', '%'] , weight: 1.5 },
      { label: 'Lien avec le poste visé', keywords: ['ce poste', 'votre entreprise', 'souhaite', 'rejoindre', 'evoluer', 'c est pourquoi', 'aujourd hui je'], weight: 1.5 },
    ],
    redFlags: [{ keywords: ['je suis ne', 'mes parents', 'mon enfance', 'je suis marie', 'celibataire'], advice: 'Restez professionnel : pas de détails sur votre enfance ou votre vie privée.' }],
    minWords: 60,
  },
  {
    id: 'pourquoi-nous',
    category: 'motivation',
    text: 'Pourquoi voulez-vous travailler chez nous ?',
    intent: 'Si vous vous êtes renseigné sur l’entreprise et si votre candidature est réfléchie.',
    tip: 'Citez un élément précis (produit, valeur, projet, actualité) et reliez-le à ce que vous apportez.',
    model:
      "Je me suis renseigné sur {entreprise} : votre développement à l’international et l’importance que vous accordez à la formation de vos équipes m’ont particulièrement marqué. Je recherche justement un environnement où je pourrai progresser tout en apportant mon expérience. Le poste de {poste} correspond exactement aux compétences que j’ai développées, notamment en gestion de projet.",
    keyPoints: [
      { label: 'Connaissance de l’entreprise', keywords: ['votre entreprise', 'vos valeurs', 'votre', 'site', 'renseigne', 'projet', 'produit', 'reputation', 'croissance', 'secteur', 'clients'], weight: 2 },
      { label: 'Ce qui vous attire', keywords: ['attire', 'interesse', 'motive', 'seduit', 'marque', 'plait', 'partage'] },
      { label: 'Ce que vous apportez', keywords: ['apporter', 'competence', 'experience', 'contribuer', 'mettre a profit', 'mon savoir'], weight: 1.5 },
    ],
    redFlags: [
      { keywords: ['salaire', 'argent', 'pres de chez moi', 'proche de chez moi', 'n importe quel'], advice: 'Ne mettez pas en avant le salaire ou la proximité : parlez du projet et de l’entreprise.' },
      vague,
    ],
  },
  {
    id: 'qualites',
    category: 'classique',
    text: 'Quelles sont vos trois principales qualités ?',
    intent: 'Votre connaissance de vous-même et la preuve concrète de vos qualités.',
    tip: 'Choisissez des qualités utiles au poste et illustrez chacune par un fait.',
    model:
      "Je dirais d’abord rigoureux : dans mon dernier poste, je vérifiais chaque commande avant envoi et nous avons réduit les erreurs de 20 %. Ensuite, je suis à l’écoute, ce qui m’a permis de fidéliser des clients exigeants. Enfin, je suis autonome : j’ai géré seul le lancement d’un nouveau fichier clients.",
    keyPoints: [
      { label: 'Qualités nommées', keywords: ['rigoureux', 'organise', 'autonome', 'ecoute', 'curieux', 'adaptable', 'perseverant', 'reactif', 'creatif', 'serieux', 'fiable', 'esprit d equipe', 'patient', 'ponctuel'], weight: 1.5 },
      { label: 'Exemple concret', keywords: ['par exemple', 'lorsque', 'quand', 'dans mon', 'lors de', 'j ai', 'ce qui m a permis', 'nous avons'], weight: 2 },
      { label: 'Résultat obtenu', keywords: ['resultat', 'permis', 'reduit', 'augmente', 'reussi', '%', 'fidelise'] },
    ],
    redFlags: [{ keywords: ['perfectionniste'], advice: '« Perfectionniste » est un cliché : choisissez une qualité plus originale et prouvez-la.' }],
  },
  {
    id: 'defauts',
    category: 'piege',
    text: 'Quel est votre principal défaut ?',
    intent: 'Votre honnêteté et votre capacité à vous améliorer.',
    tip: 'Citez un vrai défaut, non rédhibitoire pour le poste, et expliquez ce que vous faites pour le corriger.',
    model:
      "J’ai tendance à vouloir tout faire moi-même et j’ai parfois du mal à déléguer. J’en ai pris conscience lors d’un projet de groupe où j’étais surchargé. Depuis, je planifie les tâches en début de semaine et je fais davantage confiance à mes collègues, ce qui a amélioré nos délais.",
    keyPoints: [
      { label: 'Un défaut réel', keywords: ['tendance', 'defaut', 'du mal', 'parfois', 'difficulte', 'impatient', 'deleguer', 'timide', 'exigeant', 'bavard', 'stress'], weight: 2 },
      { label: 'Prise de conscience', keywords: ['conscience', 'remarque', 'compris', 'realise', 'appris'] },
      { label: 'Action pour progresser', keywords: ['depuis', 'je travaille', 'j essaie', 'je fais', 'maintenant', 'pour y remedier', 'je planifie', 'formation', 'ameliore'], weight: 2 },
    ],
    redFlags: [
      { keywords: ['je n ai pas de defaut', 'aucun defaut', 'pas de defauts'], advice: 'Dire qu’on n’a pas de défaut est la pire réponse : le recruteur y voit un manque de lucidité.' },
      { keywords: ['perfectionniste', 'trop travailleur', 'je travaille trop'], advice: 'Le « faux défaut » (perfectionniste, je travaille trop) est connu des recruteurs : soyez sincère.' },
      { keywords: ['en retard', 'paresseux', 'faineant', 'menteur'], advice: 'Évitez un défaut incompatible avec le travail (retards, paresse…).' },
    ],
  },
  {
    id: 'cinq-ans',
    category: 'motivation',
    text: 'Où vous voyez-vous dans cinq ans ?',
    intent: 'Votre ambition, votre stabilité et la cohérence de votre projet avec l’entreprise.',
    tip: 'Montrez une ambition réaliste qui passe par l’entreprise : monter en compétences, prendre des responsabilités.',
    model:
      "Dans cinq ans, j’aimerais avoir pleinement maîtrisé le poste de {poste} et pris davantage de responsabilités, par exemple en encadrant de nouveaux collaborateurs ou en pilotant des projets. Je souhaite construire cette évolution au sein de {entreprise}.",
    keyPoints: [
      { label: 'Montée en compétences', keywords: ['maitris', 'competences', 'expert', 'progresser', 'apprendre', 'evoluer', 'developper'], weight: 1.5 },
      { label: 'Responsabilités', keywords: ['responsabilites', 'encadrer', 'manager', 'piloter', 'chef', 'responsable', 'gerer une equipe'] },
      { label: 'Dans l’entreprise', keywords: ['au sein', 'chez vous', 'votre entreprise', 'dans l entreprise', 'avec vous', 'ici'], weight: 1.5 },
    ],
    redFlags: [
      { keywords: ['votre place', 'creer ma propre', 'mon entreprise', 'a l etranger', 'autre entreprise', 'ailleurs'], advice: 'Ne laissez pas penser que vous partirez vite : projetez-vous dans l’entreprise.' },
      vague,
    ],
  },
  {
    id: 'pourquoi-partir',
    category: 'piege',
    text: 'Pourquoi souhaitez-vous quitter votre poste actuel ?',
    intent: 'Si votre départ est motivé par un projet positif, et non par un conflit.',
    tip: 'Parlez de ce que vous recherchez (évolution, nouveaux défis), pas de ce que vous fuyez.',
    model:
      "J’ai beaucoup appris dans mon poste actuel, mais j’ai fait le tour de mes missions. Je recherche aujourd’hui de nouveaux défis et davantage de responsabilités, ce que le poste de {poste} me permettrait d’obtenir.",
    keyPoints: [
      { label: 'Bilan positif du poste actuel', keywords: ['appris', 'enrichissant', 'experience', 'merci', 'apporte', 'progresse'] },
      { label: 'Projet d’évolution', keywords: ['nouveaux defis', 'evoluer', 'responsabilites', 'progresser', 'recherche', 'souhaite', 'perspective', 'challenge'], weight: 2 },
    ],
    redFlags: [negative, { keywords: ['conflit', 'dispute', 'licencie', 'vire', 'mauvaise ambiance', 'pas paye'], advice: 'Évitez d’évoquer les conflits : présentez votre départ comme un choix tourné vers l’avenir.' }],
  },
  {
    id: 'salaire',
    category: 'piege',
    text: 'Quelles sont vos prétentions salariales ?',
    intent: 'Si vous connaissez le marché et si votre demande est compatible avec le budget.',
    tip: 'Donnez une fourchette réaliste, basée sur le marché et votre expérience, et restez ouvert à la discussion.',
    model:
      "Compte tenu de mon expérience et des salaires pratiqués pour ce type de poste dans la région, je vise une rémunération entre 32 000 et 36 000 euros brut par an. Je reste bien sûr ouvert à la discussion selon l’ensemble du package.",
    keyPoints: [
      { label: 'Fourchette chiffrée', keywords: ['entre', 'environ', 'fourchette', 'brut', 'net', 'euros', 'dinars', 'da', 'k', '000'], weight: 2 },
      { label: 'Justification (marché, expérience)', keywords: ['marche', 'experience', 'pratique', 'grille', 'competences', 'niveau', 'compte tenu'] },
      { label: 'Ouverture à la discussion', keywords: ['ouvert', 'discuter', 'negocier', 'avantages', 'package', 'flexible'] },
    ],
    redFlags: [{ keywords: ['le plus possible', 'ce que vous voulez', 'peu importe', 'je ne sais pas'], advice: 'Ne laissez pas la question sans réponse : renseignez-vous et donnez une fourchette.' }],
    minWords: 20,
  },
  {
    id: 'situation-difficile',
    category: 'comportementale',
    text: 'Racontez-moi une situation difficile que vous avez dû gérer.',
    intent: 'Votre façon d’agir sous pression, à partir d’un exemple réel.',
    tip: 'Utilisez la méthode STAR : Situation, Tâche, Action, Résultat. Insistez sur VOS actions.',
    model:
      "Lors de mon stage, un client important a reçu une commande erronée la veille d’un salon (situation). Je devais trouver une solution en moins de 24 heures (tâche). J’ai contacté notre fournisseur, organisé une livraison express et prévenu le client à chaque étape (action). La commande est arrivée à temps et le client a renouvelé son contrat (résultat).",
    keyPoints: [
      { label: 'Situation', keywords: ['lors de', 'quand', 'un jour', 'dans mon', 'pendant', 'situation', 'client', 'projet'] },
      { label: 'Objectif / tâche', keywords: ['je devais', 'il fallait', 'objectif', 'mission', 'mon role', 'tache'] },
      { label: 'Vos actions', keywords: ['j ai', 'contacte', 'organise', 'propose', 'mis en place', 'decide', 'pris l initiative', 'explique'], weight: 2 },
      { label: 'Résultat', keywords: ['resultat', 'finalement', 'au final', 'a temps', 'reussi', 'satisfait', 'permis', 'renouvele', '%'], weight: 1.5 },
    ],
    redFlags: [negative],
    minWords: 50,
  },
  {
    id: 'equipe',
    category: 'comportementale',
    text: 'Parlez-moi d’un désaccord avec un collègue. Comment l’avez-vous résolu ?',
    intent: 'Votre esprit d’équipe et votre gestion des conflits.',
    tip: 'Montrez que vous écoutez, que vous cherchez une solution commune et que la relation en sort renforcée.',
    model:
      "Sur un projet, un collègue et moi n’étions pas d’accord sur la priorité des tâches. J’ai proposé un échange au calme pour comprendre ses arguments, puis nous avons présenté deux options à notre responsable. Nous avons retenu un compromis et livré dans les délais. Depuis, nous faisons un point rapide chaque lundi.",
    keyPoints: [
      { label: 'Contexte du désaccord', keywords: ['desaccord', 'pas d accord', 'conflit', 'avis different', 'collegue', 'tension'] },
      { label: 'Écoute et dialogue', keywords: ['ecoute', 'compris', 'discute', 'echange', 'dialogue', 'arguments', 'point de vue'], weight: 2 },
      { label: 'Solution commune', keywords: ['compromis', 'solution', 'ensemble', 'accord', 'propose', 'trouve'], weight: 1.5 },
      { label: 'Résultat', keywords: ['resultat', 'delais', 'depuis', 'reussi', 'ameliore', 'relation'] },
    ],
    redFlags: [negative, { keywords: ['j avais raison', 'il avait tort', 'je n ai jamais de conflit'], advice: 'Évitez de chercher qui avait raison : montrez comment vous avez fait avancer l’équipe.' }],
    minWords: 45,
  },
  {
    id: 'echec',
    category: 'comportementale',
    text: 'Parlez-moi d’un échec et de ce que vous en avez appris.',
    intent: 'Votre lucidité et votre capacité à rebondir.',
    tip: 'Choisissez un vrai échec, assumez votre part de responsabilité et montrez ce que vous faites différemment depuis.',
    model:
      "Lors de mon premier projet, j’ai sous-estimé le temps nécessaire et nous avons livré avec une semaine de retard. J’en ai tiré une leçon : je découpe désormais chaque projet en étapes avec des marges, et je préviens tôt en cas de risque. Sur les projets suivants, j’ai toujours respecté les délais.",
    keyPoints: [
      { label: 'Échec assumé', keywords: ['echec', 'erreur', 'rate', 'sous estime', 'retard', 'pas reussi', 'je me suis trompe', 'ma responsabilite'], weight: 1.5 },
      { label: 'Leçon tirée', keywords: ['lecon', 'appris', 'compris', 'retenu', 'enseignement'], weight: 1.5 },
      { label: 'Changement concret', keywords: ['desormais', 'depuis', 'maintenant', 'je fais', 'je prevois', 'je decoupe', 'suivants'], weight: 1.5 },
    ],
    redFlags: [{ keywords: ['jamais echoue', 'pas d echec', 'c etait la faute'], advice: 'Assumez un échec réel sans rejeter la faute sur les autres.' }],
  },
  {
    id: 'questions-recruteur',
    category: 'classique',
    text: 'Avez-vous des questions à me poser ?',
    intent: 'Votre intérêt réel pour le poste et l’entreprise.',
    tip: 'Préparez deux ou trois questions sur le poste, l’équipe ou les projets. Ne répondez jamais « non ».',
    model:
      "Oui, merci. Comment se compose l’équipe que je rejoindrais ? Quels seraient les objectifs prioritaires pour ce poste dans les six premiers mois ? Et quelles sont les prochaines étapes du recrutement ?",
    keyPoints: [
      { label: 'Question sur le poste ou les missions', keywords: ['poste', 'missions', 'objectifs', 'projets', 'priorites', 'journee type'], weight: 1.5 },
      { label: 'Question sur l’équipe ou l’entreprise', keywords: ['equipe', 'manager', 'entreprise', 'culture', 'collegues', 'organisation'] },
      { label: 'Prochaines étapes', keywords: ['etapes', 'suite', 'processus', 'reponse', 'decision'] },
    ],
    redFlags: [
      { keywords: ['non merci', 'non pas de question', 'pas de questions', 'non c est bon'], advice: 'Ne dites jamais que vous n’avez pas de question : cela passe pour un manque d’intérêt.' },
      { keywords: ['conges', 'vacances', 'teletravail combien', 'salaire'], advice: 'Évitez de commencer par les congés ou le salaire : parlez d’abord du poste.' },
    ],
    minWords: 15,
  },
]

const q = (id: string, sectors: SectorId[], text: string, intent: string, tip: string, model: string, keyPoints: KeyPoint[], minWords = 40): JobQuestion => ({
  id,
  category: 'metier',
  sectors,
  text,
  intent,
  tip,
  model,
  keyPoints,
  minWords,
  redFlags: [vague],
})

const sectorQuestions: JobQuestion[] = [
  q('it-projet', ['informatique'], 'Décrivez un projet technique dont vous êtes fier.', 'Votre niveau technique réel et votre façon de travailler.', 'Précisez le contexte, la stack, votre rôle exact, une difficulté technique et le résultat.', "J’ai développé une application de prise de rendez-vous en React et Node.js avec une base PostgreSQL. J’étais responsable de l’API et de l’authentification. La principale difficulté était la gestion des créneaux simultanés : j’ai mis en place des transactions et des tests automatisés. L’application est utilisée par 3 cabinets et le temps de prise de rendez-vous a baissé de 40 %.", [
    { label: 'Technologies citées', keywords: ['react', 'node', 'python', 'java', 'sql', 'api', 'javascript', 'typescript', 'php', 'docker', 'base de donnees', 'git'], weight: 1.5 },
    { label: 'Votre rôle', keywords: ['j etais', 'mon role', 'responsable', 'j ai developpe', 'j ai concu', 'j ai code'] },
    { label: 'Difficulté technique', keywords: ['difficulte', 'probleme', 'bug', 'performance', 'defi', 'complexe'] },
    { label: 'Résultat', keywords: ['resultat', 'utilise', 'utilisateurs', '%', 'reduit', 'ameliore', 'livre', 'production'], weight: 1.5 },
  ]),
  q('it-bug', ['informatique'], 'Comment réagissez-vous face à un bug en production ?', 'Votre méthode, votre sang-froid et votre sens des priorités.', 'Montrez une démarche : évaluer l’impact, prévenir, corriger vite, analyser la cause, éviter que cela se reproduise.', "D’abord, j’évalue l’impact pour les utilisateurs et je préviens l’équipe. Si c’est critique, je propose un retour à la version précédente. Ensuite, je reproduis le bug, je corrige et j’ajoute un test automatisé. Enfin, nous faisons un court bilan pour comprendre la cause et éviter qu’il se reproduise.", [
    { label: 'Évaluer l’impact / prioriser', keywords: ['impact', 'priorite', 'critique', 'urgence', 'utilisateurs', 'gravite'] },
    { label: 'Communiquer', keywords: ['previens', 'equipe', 'communique', 'informe', 'alerte'] },
    { label: 'Corriger (rollback, correctif)', keywords: ['rollback', 'version precedente', 'corrige', 'correctif', 'reproduis', 'logs', 'debug'], weight: 1.5 },
    { label: 'Prévenir la récidive', keywords: ['test', 'cause', 'bilan', 'post mortem', 'eviter', 'monitoring'], weight: 1.5 },
  ]),
  q('vente-objection', ['commerce'], 'Un client vous dit : « C’est trop cher. » Que répondez-vous ?', 'Votre technique de traitement des objections.', 'Ne baissez pas le prix tout de suite : questionnez, reformulez, mettez en avant la valeur.', "Je commence par comprendre : « Trop cher par rapport à quoi ? ». Je reformule son besoin, puis je mets en avant la valeur : la durabilité, le service après-vente, les économies à long terme. Si besoin, je propose une option adaptée à son budget plutôt qu’une remise immédiate.", [
    { label: 'Questionner / comprendre', keywords: ['comprendre', 'par rapport a', 'pourquoi', 'question', 'besoin', 'ecoute'], weight: 1.5 },
    { label: 'Reformuler', keywords: ['reformule', 'si je comprends', 'vous voulez dire'] },
    { label: 'Valoriser le produit', keywords: ['valeur', 'qualite', 'avantage', 'benefice', 'durable', 'service', 'garantie', 'economie'], weight: 1.5 },
    { label: 'Proposer une alternative', keywords: ['option', 'alternative', 'propose', 'gamme', 'budget', 'paiement'] },
  ]),
  q('vente-resultats', ['commerce', 'marketing'], 'Quel est votre meilleur résultat commercial ?', 'Votre orientation résultats, chiffres à l’appui.', 'Donnez un chiffre précis, le contexte et la méthode qui vous a permis d’y arriver.', "L’an dernier, j’ai dépassé mon objectif annuel de 18 % en développant un nouveau secteur géographique. J’ai prospecté 120 entreprises, obtenu 25 rendez-vous et signé 9 nouveaux clients, dont deux grands comptes.", [
    { label: 'Résultat chiffré', keywords: ['%', 'objectif', 'chiffre d affaires', 'ca', 'clients', 'ventes', 'euros'], weight: 2 },
    { label: 'Méthode', keywords: ['prospecte', 'rendez vous', 'strategie', 'relance', 'fidelise', 'campagne', 'methode'], weight: 1.5 },
  ]),
  q('marketing-campagne', ['marketing'], 'Présentez une campagne que vous avez menée et comment vous avez mesuré son succès.', 'Votre sens stratégique et votre pilotage par les données.', 'Objectif, cible, canaux, budget, indicateurs (KPI) et résultats.', "J’ai lancé une campagne Instagram pour un nouveau produit, ciblant les 18-30 ans. Avec un budget de 2 000 euros, nous avons combiné publicités et partenariats avec des influenceurs. Nous suivions le taux d’engagement et le coût par acquisition : 45 000 vues, 4,2 % d’engagement et 600 ventes.", [
    { label: 'Objectif et cible', keywords: ['objectif', 'cible', 'public', 'notoriete', 'lancement'] },
    { label: 'Canaux utilisés', keywords: ['instagram', 'facebook', 'linkedin', 'tiktok', 'email', 'seo', 'publicite', 'influence', 'reseaux'] },
    { label: 'Indicateurs (KPI)', keywords: ['kpi', 'taux', 'engagement', 'conversion', 'cout', 'roi', 'clics', 'vues', 'analytics'], weight: 1.5 },
    { label: 'Résultats', keywords: ['resultat', '%', 'ventes', 'leads', 'abonnes'], weight: 1.5 },
  ]),
  q('finance-erreur', ['finance'], 'Vous découvrez une erreur dans des comptes déjà validés. Que faites-vous ?', 'Votre rigueur et votre intégrité.', 'Transparence immédiate, analyse de l’impact, correction documentée, mesure préventive.', "Je vérifie d’abord l’erreur et j’en mesure l’impact. Ensuite, j’informe immédiatement mon responsable avec les éléments chiffrés. Je propose une écriture de correction documentée, puis un contrôle supplémentaire pour éviter qu’elle se reproduise.", [
    { label: 'Vérifier et mesurer l’impact', keywords: ['verifie', 'impact', 'montant', 'analyse', 'mesure'] },
    { label: 'Informer sa hiérarchie', keywords: ['informe', 'responsable', 'previens', 'signale', 'transparence', 'hierarchie'], weight: 2 },
    { label: 'Corriger et documenter', keywords: ['correction', 'ecriture', 'corrige', 'documente', 'regularise', 'extourne'] },
    { label: 'Prévenir', keywords: ['controle', 'procedure', 'eviter', 'prevenir', 'verification'] },
  ]),
  q('sante-patient', ['sante'], 'Comment réagissez-vous face à un patient ou un proche agressif ?', 'Votre sang-froid, votre empathie et le respect des protocoles.', 'Calme, écoute, reformulation, sécurité, appel à l’équipe si besoin, traçabilité.', "Je reste calme et je garde une distance de sécurité. J’écoute la personne pour comprendre la cause de sa colère, souvent l’inquiétude, et je reformule. Si la situation dégénère, je fais appel à un collègue ou à la sécurité. Ensuite, je trace l’incident dans le dossier selon le protocole.", [
    { label: 'Calme et sécurité', keywords: ['calme', 'securite', 'distance', 'sang froid', 'posement'], weight: 1.5 },
    { label: 'Écoute et empathie', keywords: ['ecoute', 'comprendre', 'inquietude', 'empathie', 'reformule', 'rassure'], weight: 1.5 },
    { label: 'Appel à l’équipe', keywords: ['collegue', 'equipe', 'cadre', 'medecin', 'securite', 'aide'] },
    { label: 'Traçabilité', keywords: ['trace', 'dossier', 'protocole', 'signale', 'transmission', 'declare'] },
  ]),
  q('ing-securite', ['ingenierie', 'logistique'], 'Sur un chantier ou un site, vous constatez qu’une règle de sécurité n’est pas respectée. Que faites-vous ?', 'Votre sens des responsabilités en matière de sécurité.', 'La sécurité passe avant les délais : arrêter, sécuriser, informer, expliquer, suivre.', "Je fais arrêter immédiatement l’opération à risque et je sécurise la zone. J’explique calmement la règle à la personne concernée, puis j’informe le responsable sécurité. Ensuite, je vérifie que les équipements sont disponibles et je propose un rappel des consignes à toute l’équipe.", [
    { label: 'Arrêter / sécuriser', keywords: ['arrete', 'stop', 'securise', 'immediatement', 'interromps', 'balise'], weight: 2 },
    { label: 'Expliquer', keywords: ['explique', 'rappelle', 'sensibilise', 'consigne'] },
    { label: 'Informer', keywords: ['informe', 'responsable', 'hse', 'signale', 'chef de chantier'] },
    { label: 'Prévention', keywords: ['formation', 'rappel', 'equipements', 'epi', 'verifie', 'prevenir'] },
  ]),
  q('hotel-client', ['hotellerie'], 'Un client se plaint de sa chambre ou de son plat. Comment gérez-vous la situation ?', 'Votre sens du service et votre gestion des réclamations.', 'Écouter, s’excuser, proposer une solution rapide, faire un geste, vérifier la satisfaction.', "J’écoute le client sans l’interrompre et je m’excuse pour la gêne. Je propose immédiatement une solution : changer de chambre ou refaire le plat. Selon la situation, j’offre un petit geste commercial, puis je reviens vers lui pour m’assurer qu’il est satisfait.", [
    { label: 'Écouter et s’excuser', keywords: ['ecoute', 'excuse', 'desole', 'comprends'], weight: 1.5 },
    { label: 'Solution rapide', keywords: ['solution', 'change', 'remplace', 'refaire', 'propose', 'immediatement'], weight: 1.5 },
    { label: 'Geste commercial', keywords: ['geste', 'offre', 'offert', 'reduction', 'compensation'] },
    { label: 'Suivi de la satisfaction', keywords: ['satisfait', 'reviens', 'verifie', 'suivi', 'satisfaction'] },
  ]),
  q('enseignement-eleve', ['enseignement'], 'Comment gérez-vous un élève en difficulté ou qui perturbe la classe ?', 'Votre pédagogie et votre autorité bienveillante.', 'Comprendre la cause, différencier, poser un cadre clair, impliquer les parents ou l’équipe.', "Je commence par un échange individuel pour comprendre l’origine du comportement. Je rappelle le cadre de façon claire et constante, et j’adapte mes activités : travail en petits groupes, objectifs intermédiaires. Si besoin, j’associe les parents et l’équipe pédagogique pour un suivi commun.", [
    { label: 'Comprendre la cause', keywords: ['comprendre', 'echange', 'individuel', 'origine', 'ecoute', 'cause'], weight: 1.5 },
    { label: 'Cadre clair', keywords: ['cadre', 'regles', 'limites', 'autorite', 'constant'] },
    { label: 'Pédagogie adaptée', keywords: ['adapte', 'differenci', 'groupe', 'objectifs', 'activites', 'valorise'], weight: 1.5 },
    { label: 'Travail avec les parents / l’équipe', keywords: ['parents', 'equipe', 'collegues', 'suivi', 'direction'] },
  ]),
  q('rh-recrutement', ['rh'], 'Comment menez-vous un recrutement de A à Z ?', 'Votre méthode et votre connaissance du processus.', 'Analyse du besoin, fiche de poste, sourcing, présélection, entretiens, décision, intégration.', "J’analyse d’abord le besoin avec le manager et je rédige la fiche de poste. Je diffuse l’offre sur les bons canaux et je fais du sourcing sur LinkedIn. Après une présélection téléphonique, j’organise des entretiens structurés avec une grille commune. Enfin, je prépare l’intégration du candidat retenu.", [
    { label: 'Analyse du besoin', keywords: ['besoin', 'manager', 'fiche de poste', 'profil'] },
    { label: 'Sourcing', keywords: ['sourcing', 'diffuse', 'annonce', 'linkedin', 'jobboard', 'cooptation', 'canaux'] },
    { label: 'Sélection structurée', keywords: ['preselection', 'entretien', 'grille', 'test', 'evaluation', 'criteres'], weight: 1.5 },
    { label: 'Intégration', keywords: ['integration', 'onboarding', 'accueil', 'periode d essai'] },
  ]),
  q('admin-priorites', ['administratif', 'rh', 'autre'], 'Comment organisez-vous vos priorités quand tout est urgent ?', 'Votre organisation et votre gestion du stress.', 'Classer par urgence et importance, planifier, communiquer sur les délais, rester calme.', "Je liste toutes les demandes et je les classe selon leur urgence et leur importance. Je traite d’abord ce qui bloque les autres ou a une échéance proche. Si deux demandes entrent en conflit, j’en parle à mon responsable pour arbitrer. J’utilise un agenda partagé pour que chacun connaisse les délais.", [
    { label: 'Lister et classer', keywords: ['liste', 'classe', 'urgence', 'importance', 'prioris', 'eisenhower'], weight: 2 },
    { label: 'Planifier', keywords: ['planifie', 'agenda', 'outil', 'planning', 'echeance', 'to do'] },
    { label: 'Communiquer / arbitrer', keywords: ['responsable', 'arbitrer', 'communique', 'previens', 'delais'], weight: 1.5 },
  ]),
]

export function buildQuestionSet(sector: SectorId): JobQuestion[] {
  const specific = sectorQuestions.filter((x) => x.sectors?.includes(sector))
  const fallback = specific.length ? specific : sectorQuestions.filter((x) => x.id === 'admin-priorites')
  return [...common, ...fallback]
}

export function fill(text: string, poste: string, entreprise: string): string {
  return text.replace(/\{poste\}/g, poste || 'ce poste').replace(/\{entreprise\}/g, entreprise || 'votre entreprise')
}

export const checklist = {
  avant: [
    'Relire l’offre et surligner les compétences demandées',
    'Se renseigner sur l’entreprise : activité, actualités, valeurs',
    'Préparer 3 exemples concrets avec la méthode STAR',
    'Préparer 2 ou 3 questions à poser au recruteur',
    'Repérer le trajet ou tester la visio (micro, caméra, connexion)',
    'Imprimer CV et lettre, préparer une tenue adaptée',
  ],
  pendant: [
    'Arriver 10 minutes en avance',
    'Saluer, sourire, regarder son interlocuteur',
    'Répondre de façon structurée, avec des exemples',
    'Prendre quelques notes',
    'Demander les prochaines étapes à la fin',
  ],
  apres: ['Envoyer un e-mail de remerciement dans les 24 heures', 'Noter les questions posées pour progresser', 'Relancer poliment après une semaine sans réponse'],
}
