import { TCFMultipleChoiceQuestion } from './types'

/**
 * Questions supplémentaires (grammaire, compréhension écrite, compréhension
 * orale lue par la synthèse vocale du navigateur).
 */

const g = (
  id: string,
  level: TCFMultipleChoiceQuestion['level'],
  context: string,
  question: string,
  text: string,
  options: string[],
  correctAnswer: number,
  explanation: string,
): TCFMultipleChoiceQuestion => ({ id, type: 'grammaire', level, context, question, text, options, correctAnswer, explanation })

export const grammaireExtra: TCFMultipleChoiceQuestion[] = [
  // A1
  g('gr-x-a1-1', 'a1', 'Conjugaison du verbe avoir', 'Complétez la phrase :', 'Nous ___ deux enfants.', ['avons', 'avez', 'ont', 'as'], 0, "Avec « nous », le verbe avoir se conjugue « avons »."),
  g('gr-x-a1-2', 'a1', 'Articles indéfinis', "Choisissez l'article correct :", "J'achète ___ pommes au marché.", ['des', 'un', 'une', 'le'], 0, "« Pommes » est au pluriel et indéfini : on utilise « des »."),
  g('gr-x-a1-3', 'a1', 'La négation', 'Choisissez la phrase négative correcte :', 'Je ___ parle ___ anglais.', ['ne … pas', 'pas … ne', 'ne … rien', 'non … pas'], 0, "La négation simple s'écrit « ne … pas » autour du verbe conjugué."),
  g('gr-x-a1-4', 'a1', 'Prépositions de lieu', 'Complétez :', "J'habite ___ Algérie, ___ Oran.", ['en … à', 'à … en', 'au … à', 'en … en'], 0, "On dit « en » devant un pays féminin et « à » devant une ville."),
  // A2
  g('gr-x-a2-1', 'a2', 'Futur proche', 'Choisissez la forme correcte :', 'Demain, nous ___ visiter le musée.', ['allons', 'sommes', 'avons', 'irons aller'], 0, "Le futur proche se forme avec « aller » au présent + infinitif."),
  g('gr-x-a2-2', 'a2', 'Pronoms COD', 'Remplacez « Marie » par un pronom : « Je vois Marie. »', 'Je ___ vois.', ['la', 'lui', 'le', 'leur'], 0, "« Marie » est un COD féminin singulier : on utilise « la »."),
  g('gr-x-a2-3', 'a2', 'Imparfait', "Choisissez le verbe à l'imparfait :", 'Quand j’étais petit, je ___ souvent à la plage.', ['allais', 'suis allé', 'irai', 'vais'], 0, "Une habitude dans le passé s'exprime à l'imparfait."),
  g('gr-x-a2-4', 'a2', 'Comparatif', 'Complétez :', 'Le train est ___ rapide ___ le bus.', ['plus … que', 'plus … de', 'autant … de', 'très … que'], 0, "Le comparatif de supériorité se construit avec « plus … que »."),
  // B1
  g('gr-x-b1-1', 'b1', 'Subjonctif après « il faut que »', 'Choisissez la bonne forme :', 'Il faut que tu ___ ton dossier avant vendredi.', ['finisses', 'finis', 'finiras', 'finissais'], 0, "« Il faut que » est suivi du subjonctif : « que tu finisses »."),
  g('gr-x-b1-2', 'b1', 'Pronom « en »', 'Remplacez « de Lyon » par un pronom : « Je reviens de Lyon. »', "J'___ reviens.", ['en', 'y', 'le', 'lui'], 0, "« En » remplace un complément introduit par « de » (lieu de provenance)."),
  g('gr-x-b1-3', 'b1', 'Conditionnel présent', 'Complétez la demande polie au conditionnel :', '___-vous m’indiquer le chemin, s’il vous plaît ?', ['Pourriez', 'Pourrez', 'Pouviez', 'Pourrons'], 0, "Le conditionnel « pourriez » exprime une demande polie."),
  g('gr-x-b1-4', 'b1', 'Accord du participe passé', 'Choisissez la forme correcte :', 'Les lettres que j’ai ___ sont arrivées.', ['écrites', 'écrit', 'écrits', 'écrite'], 0, "Avec « avoir », le participe s'accorde avec le COD placé avant (« les lettres », féminin pluriel)."),
  // B2
  g('gr-x-b2-1', 'b2', 'Concession', 'Choisissez le connecteur correct :', '___ il pleuve, nous sortirons.', ['Bien qu’', 'Parce qu’', 'Puisqu’', 'Alors qu’'], 0, "« Bien que » exprime la concession et entraîne le subjonctif."),
  g('gr-x-b2-2', 'b2', 'Hypothèse au passé', 'Complétez :', 'Si j’avais su, je ___ plus tôt.', ['serais venu', 'viendrais', 'suis venu', 'venais'], 0, "Si + plus-que-parfait → conditionnel passé."),
  g('gr-x-b2-3', 'b2', 'Pronoms relatifs composés', 'Complétez :', 'C’est le projet ___ je travaille depuis un an.', ['sur lequel', 'que', 'dont', 'lequel'], 0, "« Travailler sur » → « sur lequel »."),
  g('gr-x-b2-4', 'b2', 'Discours indirect', 'Transformez : Il a dit : « Je partirai demain. »', 'Il a dit qu’il ___ le lendemain.', ['partirait', 'partira', 'part', 'est parti'], 0, "Au discours indirect au passé, le futur devient conditionnel présent."),
  // C1
  g('gr-x-c1-1', 'c1', 'Subjonctif passé', 'Complétez :', 'Je regrette que vous n’___ pas pu assister à la réunion.', ['ayez', 'avez', 'aviez', 'aurez'], 0, "Après « regretter que », subjonctif ; l'action étant passée, subjonctif passé : « que vous ayez pu »."),
  g('gr-x-c1-2', 'c1', 'Participe présent et gérondif', 'Choisissez la forme la plus juste :', '___ les délais, l’équipe a livré le projet à temps.', ['Respectant', 'Respecté', 'En respect', 'Respecter'], 0, "Le participe présent « respectant » exprime ici la manière ou la cause."),
  g('gr-x-c1-3', 'c1', 'Connecteurs logiques', 'Choisissez le connecteur adapté :', 'Les résultats sont encourageants ; ___, il faudra confirmer ces données.', ['toutefois', 'donc', 'car', 'ainsi'], 0, "« Toutefois » introduit une nuance ou une restriction."),
  g('gr-x-c1-4', 'c1', 'Accord avec « dont »', 'Complétez :', 'C’est une décision ___ les conséquences restent incertaines.', ['dont', 'que', 'où', 'laquelle'], 0, "« Les conséquences de la décision » → « dont »."),
  // C2
  g('gr-x-c2-1', 'c2', 'Concordance des temps', 'Choisissez la forme littéraire correcte :', 'Il fallait qu’il ___ avant la nuit.', ['partît', 'part', 'partira', 'partirait'], 0, "En registre soutenu, la concordance impose le subjonctif imparfait : « qu'il partît »."),
  g('gr-x-c2-2', 'c2', 'Ne explétif', 'Choisissez la phrase correcte en registre soutenu :', 'Je crains qu’il ___ trop tard.', ['ne soit', 'soit pas', 'n’est', 'ne sera'], 0, "Après « craindre que », le « ne » explétif est d'usage soutenu, suivi du subjonctif."),
  g('gr-x-c2-3', 'c2', 'Nuances lexicales', 'Choisissez le mot juste :', 'Son discours, d’une rare ___, a convaincu l’assemblée.', ['éloquence', 'élocution', 'élégance verbale', 'loquacité'], 0, "« Éloquence » désigne l'art de convaincre par la parole."),
  g('gr-x-c2-4', 'c2', 'Accord de « quelque »', 'Complétez :', '___ efforts qu’il fasse, il n’y parviendra pas seul.', ['Quelques', 'Quelque', 'Quels que', 'Quel que'], 0, "Devant un nom, « quelque » est adjectif et s'accorde : « quelques efforts »."),
]

const ce = (
  id: string,
  level: TCFMultipleChoiceQuestion['level'],
  context: string,
  text: string,
  question: string,
  options: string[],
  correctAnswer: number,
  explanation: string,
): TCFMultipleChoiceQuestion => ({ id, type: 'comprehension-ecrite', level, context, text, question, options, correctAnswer, explanation })

export const comprehensionEcriteExtra: TCFMultipleChoiceQuestion[] = [
  ce('ce-x-1', 'a1', 'Message', 'Salut Karim, je suis malade aujourd’hui. Je ne viens pas au cours. Tu peux me prêter tes notes demain ? Merci, Yasmine.', 'Que demande Yasmine ?', ['Les notes du cours', 'Un médicament', 'Un rendez-vous chez le médecin'], 0, "Yasmine demande à Karim de lui prêter ses notes."),
  ce('ce-x-2', 'a2', 'Annonce', 'La bibliothèque municipale sera fermée du 1er au 15 août pour travaux. Les livres empruntés peuvent être déposés dans la boîte de retour, à droite de l’entrée.', 'Que peut-on faire pendant la fermeture ?', ['Rendre ses livres dans la boîte', 'Emprunter des livres', 'Travailler dans la bibliothèque'], 0, "La boîte de retour reste disponible pendant les travaux."),
  ce('ce-x-3', 'a2', 'Courriel', 'Madame, votre colis n’a pas pu être livré car vous étiez absente. Il vous attend au bureau de poste de votre quartier pendant 15 jours. Merci de présenter une pièce d’identité.', 'Que doit faire la destinataire ?', ['Aller chercher le colis avec une pièce d’identité', 'Attendre une nouvelle livraison', 'Appeler le livreur'], 0, "Le colis est disponible au bureau de poste sur présentation d'une pièce d'identité."),
  ce('ce-x-4', 'b1', 'Article', 'De plus en plus d’entreprises proposent la semaine de quatre jours. Les salariés travaillent autant d’heures, mais sur quatre journées plus longues. Selon une étude récente, cette organisation réduit l’absentéisme sans faire baisser la productivité.', 'Selon le texte, quel est l’effet de la semaine de quatre jours ?', ['Moins d’absences, productivité stable', 'Moins d’heures de travail au total', 'Une baisse de la productivité'], 0, "Le texte indique une baisse de l'absentéisme sans perte de productivité."),
  ce('ce-x-5', 'b1', 'Règlement', 'Les étudiants étrangers doivent valider leur visa long séjour en ligne dans les trois mois suivant leur arrivée en France. Sans cette démarche, ils se trouvent en situation irrégulière.', 'Que risque un étudiant qui ne valide pas son visa ?', ['D’être en situation irrégulière', 'De perdre sa bourse', 'De devoir repasser un examen'], 0, "Le texte précise que l'absence de validation rend la situation irrégulière."),
  ce('ce-x-6', 'b2', 'Tribune', 'Si les réseaux sociaux ont démocratisé l’accès à l’information, ils ont aussi favorisé la circulation de rumeurs. Il ne s’agit pas de les interdire, mais d’apprendre aux citoyens, dès l’école, à vérifier leurs sources.', 'Quelle est la position de l’auteur ?', ['Il faut éduquer à la vérification des sources', 'Il faut interdire les réseaux sociaux', 'Les rumeurs ne posent pas de problème'], 0, "L'auteur refuse l'interdiction et propose l'éducation aux médias."),
  ce('ce-x-7', 'c1', 'Essai', 'L’urbanisation galopante n’est pas une fatalité : densifier intelligemment les villes permettrait de préserver les terres agricoles, à condition toutefois d’y maintenir des espaces verts suffisants pour garantir la qualité de vie.', 'Quelle condition l’auteur pose-t-il à la densification ?', ['Maintenir assez d’espaces verts', 'Construire en dehors des villes', 'Réduire les terres agricoles'], 0, "La densification n'est souhaitable que si des espaces verts sont préservés."),
  ce('ce-x-8', 'c2', 'Critique littéraire', 'Loin de céder à la facilité du pathos, la romancière distille l’émotion par touches successives, si bien que le lecteur, à son insu, se trouve submergé au dernier chapitre.', 'Comment la romancière suscite-t-elle l’émotion ?', ['Progressivement et avec retenue', 'De façon spectaculaire dès le début', 'Elle n’en suscite aucune'], 0, "« Par touches successives » et « loin du pathos » indiquent une émotion progressive et retenue."),
]

const co = (
  id: string,
  level: TCFMultipleChoiceQuestion['level'],
  context: string,
  script: string,
  question: string,
  options: string[],
  correctAnswer: number,
  explanation: string,
): TCFMultipleChoiceQuestion => ({ id, type: 'comprehension-orale', level, context, script, question, options, correctAnswer, explanation })

export const comprehensionOraleExtra: TCFMultipleChoiceQuestion[] = [
  co('co-x-1', 'a1', 'À la gare', 'Mesdames et messieurs, le train numéro 4512 à destination de Marseille partira voie 3, avec un retard de dix minutes.', 'Quel est le problème annoncé ?', ['Le train a dix minutes de retard', 'Le train est annulé', 'Le train change de destination'], 0, "L'annonce indique un retard de dix minutes."),
  co('co-x-2', 'a2', 'Répondeur', 'Bonjour, ici le cabinet du docteur Benali. Votre rendez-vous de jeudi est déplacé à vendredi, même heure. Merci de rappeler pour confirmer.', 'Que doit faire la personne ?', ['Rappeler pour confirmer', 'Venir jeudi', 'Choisir une autre heure'], 0, "Le message demande de rappeler pour confirmer le nouveau rendez-vous."),
  co('co-x-3', 'b1', 'Radio', 'À partir de lundi, les transports en commun seront gratuits le week-end pour les moins de vingt-cinq ans. La mairie espère ainsi réduire l’usage de la voiture en centre-ville.', 'Quel est l’objectif de la mesure ?', ['Réduire l’usage de la voiture', 'Augmenter le prix des transports', 'Fermer le centre-ville'], 0, "La mairie veut réduire l'usage de la voiture."),
  co('co-x-4', 'b1', 'Conseil d’orientation', 'Avant de choisir votre master, renseignez-vous sur les débouchés : consultez les enquêtes d’insertion des anciens étudiants et n’hésitez pas à contacter des professionnels du secteur.', 'Que conseille-t-on ?', ['Se renseigner sur les débouchés', 'Choisir le master le plus court', 'Éviter les professionnels'], 0, "Le conseil principal est de se renseigner sur les débouchés."),
  co('co-x-5', 'b2', 'Débat', 'Je ne suis pas opposé au télétravail, loin de là. Mais il faut reconnaître qu’il isole certains salariés, notamment les plus jeunes, qui ont besoin d’apprendre au contact de leurs collègues.', 'Quelle est la position de l’intervenant ?', ['Favorable, mais conscient de ses limites', 'Totalement opposé', 'Indifférent'], 0, "« Je ne suis pas opposé… mais » : une position nuancée."),
  co('co-x-6', 'c1', 'Conférence', 'Contrairement à une idée reçue, le bilinguisme précoce ne retarde pas l’acquisition du langage ; il favorise même, selon plusieurs travaux, une plus grande flexibilité cognitive.', 'Que dit le conférencier du bilinguisme précoce ?', ['Il favorise la flexibilité cognitive', 'Il retarde le langage', 'Il n’a aucun effet'], 0, "Le conférencier contredit l'idée reçue et souligne un bénéfice cognitif."),
]
