import { T, PageTitle, FadeIn } from '@/app/components/Animated'
import { Metadata } from 'next';
import { Breadcrumbs } from '@/app/components/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Guide Complet du CV Canadien | Format et Conseils',
  description: 'Guide détaillé pour créer un CV format canadien parfait. Découvrez les normes, exemples et conseils pour maximiser vos chances de décrocher un emploi au Canada.',
  keywords: 'cv canadien, format cv canada, exemple cv canadien, normes cv canada, conseils cv canada',
};

export default function GuideCanadianCV() {
  return (
    <div className="min-h-screen bg-white">
      <Breadcrumbs />
      
      <div className="container mx-auto px-4 py-8">
        <PageTitle className="text-4xl font-bold text-center mb-8">{"Guide Complet du CV Format Canadien"}</PageTitle>

        <div className="prose prose-lg max-w-4xl mx-auto">
          <FadeIn><h2><T>{"Comprendre le Format CV Canadien"}</T></h2></FadeIn>
          <p>
            <T>{"Le CV canadien se distingue par sa concision et son approche directe. Contrairement au CV européen, il ne nécessite pas de photo et doit se concentrer uniquement sur les informations professionnelles pertinentes."}</T>
          </p>

          <FadeIn><h2><T>{"Éléments Essentiels du CV Canadien"}</T></h2></FadeIn>
          <ul>
            <li>
              <strong><T>{"Informations Personnelles"}</T></strong> : <><T>{"Nom, adresse, téléphone et email professionnel. Pas de photo, âge, statut matrimonial ou informations personnelles."}</T></></li>
            <li>
              <strong><T>{"Résumé Professionnel"}</T></strong> : <><T>{"Bref aperçu de vos compétences clés et objectifs professionnels en 3-4 lignes."}</T></></li>
            <li>
              <strong><T>{"Expérience Professionnelle"}</T></strong> : <><T>{"En ordre chronologique inverse, mettant l'accent sur les réalisations quantifiables."}</T></></li>
            <li>
              <strong><T>{"Formation"}</T></strong> : <><T>{"Diplômes et certifications pertinents, avec les équivalences canadiennes si nécessaire."}</T></></li>
          </ul>

          <FadeIn><h2><T>{"Conseils pour un CV Canadien Efficace"}</T></h2></FadeIn>
          <ol>
            <li>
              <strong><T>{"Adaptez votre CV"}</T></strong> : <><T>{"Personnalisez votre CV pour chaque poste en utilisant des mots-clés de l'offre d'emploi."}</T></></li>
            <li>
              <strong><T>{"Soyez Concis"}</T></strong> : <><T>{"Le CV ne doit pas dépasser 2 pages, privilégiez les informations récentes et pertinentes."}</T></></li>
            <li>
              <strong><T>{"Utilisez des Verbes d'Action"}</T></strong> : <><T>{"\"Géré\", \"Développé\", \"Optimisé\" pour décrire vos réalisations."}</T></></li>
            <li>
              <strong><T>{"Incluez des Résultats Mesurables"}</T></strong> : <><T>{"Chiffres, pourcentages et réalisations concrètes."}</T></></li>
          </ol>

          <FadeIn><h2><T>{"Erreurs à Éviter"}</T></h2></FadeIn>
          <ul>
            <li><T>{"Ne pas inclure de photo ou d'informations personnelles non pertinentes"}</T></li>
            <li><T>{"Éviter les longues phrases et les paragraphes denses"}</T></li>
            <li><T>{"Ne pas utiliser d'abréviations ou de jargon spécifique"}</T></li>
            <li><T>{"Ne pas mentionner de références (sauf si demandées)"}</T></li>
          </ul>

          <FadeIn><h2><T>{"Sections Optionnelles mais Valorisantes"}</T></h2></FadeIn>
          <ul>
            <li>
              <strong><T>{"Bénévolat"}</T></strong> : <><T>{"Très apprécié au Canada, surtout si lié au domaine professionnel"}</T></></li>
            <li>
              <strong><T>{"Compétences Linguistiques"}</T></strong> : <><T>{"Niveau en anglais et français, autres langues si pertinent"}</T></></li>
            <li>
              <strong><T>{"Projets Spéciaux"}</T></strong> : <><T>{"Réalisations notables hors du cadre professionnel traditionnel"}</T></></li>
          </ul>

          <FadeIn className="bg-violet-50 p-6 rounded-lg my-8">
            <h3 className="text-violet-800 font-semibold mb-4"><T>{"Conseil Pro"}</T></h3>
            <p className="text-violet-900">
              <T>{"Utilisez notre outil de création de CV canadien pour générer un CV parfaitement formaté selon les standards canadiens. Notre outil intègre automatiquement toutes les bonnes pratiques mentionnées dans ce guide."}</T>
            </p>
            <a
              href="/canadian-builder" 
              className="inline-block mt-4 px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
            >
              <T>{"Créer mon CV Canadien"}</T>
            </a>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
