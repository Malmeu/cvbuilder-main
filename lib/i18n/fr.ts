// Dictionnaire de référence : les autres langues doivent avoir la même forme.
const fr = {
  meta: {
    title: 'CV Diali | Créateur de CV Professionnel et Simulateur Visa',
    description:
      "Créez votre CV professionnel format canadien et préparez votre entretien visa avec notre simulateur IA. Conseils d'experts et outils gratuits pour réussir.",
  },
  language: {
    label: 'Langue',
    names: { fr: 'Français', en: 'English', ar: 'العربية' },
  },
  nav: {
    home: 'CV Diali, accueil',
    classic: 'CV Classique',
    canadian: 'CV Canadien',
    european: 'CV Européen',
    dashboard: 'Tableau de bord',
    tools: 'Outils',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    signOut: 'Déconnexion',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    error: 'Erreur',
    signedOut: 'Déconnexion réussie',
    seeYou: 'À bientôt !',
  },
  footer: {
    tagline: 'Des CV clairs et professionnels, et une préparation sérieuse à vos entretiens de visa.',
    product: 'Produit',
    guides: 'Guides',
    about: 'CV Diali',
    classic: 'CV Classique',
    canadian: 'CV Canadien',
    european: 'CV Européen (Europass)',
    visa: 'Simulateur d’entretien visa',
    letter: 'Lettre de motivation',
    analyzer: 'Analyseur de CV',
    tcf: 'Préparation au TCF',
    jobInterview: 'Entretien d’embauche',
    guideCv: 'Rédiger un CV canadien',
    guideVisa: 'Obtenir un visa étudiant',
    immigration: 'Immigration',
    contact: 'Contact',
    ideas: 'Boîte à idées',
    donate: 'Soutenir le projet',
    rights: 'Tous droits réservés.',
    privacy: 'Confidentialité',
    terms: 'Conditions d’utilisation',
    on: 'CV Diali sur',
  },
  cookie: {
    message: 'Nous utilisons des cookies pour assurer le bon fonctionnement du site et mesurer son audience.',
    accept: 'Accepter',
    more: 'En savoir plus',
    close: 'Fermer',
  },
  home: {
    eyebrow: 'Créateur de CV gratuit',
    titleLead: 'Un CV clair et professionnel,',
    titleAccent: 'prêt à être envoyé.',
    subtitle:
      'Remplissez votre parcours, choisissez une mise en page soignée et téléchargez votre CV en PDF, au format classique, canadien ou européen.',
    ctaPrimary: 'Créer mon CV',
    ctaSecondary: 'Format canadien',
    perks: ['Gratuit', 'Export PDF', 'Aperçu en temps réel'],
    mock: {
      name: 'Amina Benali',
      role: 'Ingénieure logiciel',
      experience: 'Expérience',
      education: 'Formation',
      skills: 'Compétences',
      skillList: ['React', 'TypeScript', 'SQL', 'Figma', 'Agile'],
      atsBadge: 'Compatible ATS',
      pdfBadge: 'PDF prêt',
      typing: 'Rédaction en cours…',
    },
    stats: [
      { value: 3, suffix: '', label: 'formats de CV' },
      { value: 3, suffix: '', label: 'langues du site' },
      { value: 100, suffix: '%', label: 'gratuit' },
    ],
    marquee: ['CV Classique', 'CV Canadien', 'Europass', 'Export PDF', 'Simulateur visa', 'Aperçu en direct', 'Compatible ATS'],
    formatsTitle: 'Trois formats, selon votre marché',
    formatsText:
      'Les attentes ne sont pas les mêmes partout. Choisissez le format qui correspond aux recruteurs que vous visez.',
    start: 'Commencer',
    formats: [
      {
        title: 'CV Classique',
        description: 'Une mise en page sobre, adaptée à la plupart des secteurs et des marchés.',
        points: ['Photo de profil facultative', 'Plusieurs palettes de couleurs', 'Export PDF'],
      },
      {
        title: 'CV Canadien',
        description: 'Un format conforme aux attentes des recruteurs au Canada.',
        points: ['Sans photo, selon les usages canadiens', 'Version française ou anglaise', 'Export PDF'],
      },
      {
        title: 'CV Européen',
        description: 'Les rubriques du format Europass, attendues dans l’Union européenne.',
        points: ['Grille des langues A1 à C2 (CECRL)', 'Niveau de diplôme CEC et permis de conduire', 'Version française ou anglaise'],
      },
    ],
    stepsTitle: 'Trois étapes, quelques minutes',
    steps: [
      { title: 'Renseignez votre parcours', text: 'Expériences, formations, compétences : un formulaire guidé, section par section.' },
      { title: 'Choisissez la présentation', text: 'Choisissez vos couleurs. L’aperçu se met à jour au fil de la saisie.' },
      { title: 'Téléchargez en PDF', text: 'Un fichier propre, prêt à être joint à vos candidatures.' },
    ],
    visaTitle: 'Préparez votre entretien de visa étudiant',
    visaText:
      'Entraînez-vous avec un simulateur qui pose les questions d’un agent consulaire et vous aide à formuler des réponses claires et cohérentes.',
    visaCta: 'Lancer une simulation',
    visaQuestion: 'Pourquoi avez-vous choisi cette université ?',
    visaAnswer: 'Pour son programme en génie logiciel et ses stages en entreprise…',
    tipsTitle: 'Conseils pour un bon CV',
    tipsLink: 'Lire le guide du CV canadien',
    tips: [
      { title: 'Restez concis', text: 'Une à deux pages suffisent. Gardez uniquement ce qui sert le poste visé.' },
      { title: 'Adaptez chaque envoi', text: 'Mettez en avant les compétences et les résultats qui correspondent à l’offre.' },
      { title: 'Reprenez les mots-clés', text: 'Utilisez le vocabulaire de l’annonce pour passer les filtres automatiques.' },
    ],
    finalTitle: 'Prêt à commencer ?',
    finalText: 'Votre CV est prêt en quelques minutes. Gratuitement.',
    independent: 'CV Diali est un projet indépendant et gratuit.',
    suggest: 'Proposer une idée',
    support: 'Soutenir le projet',
  },
}

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends readonly (infer U)[]
      ? Widen<U>[]
      : { [K in keyof T]: Widen<T[K]> }

export type Dictionary = Widen<typeof fr>
export default fr as Dictionary
