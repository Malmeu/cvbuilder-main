import { T, PageTitle, FadeIn } from '@/app/components/Animated'
import { Metadata } from 'next';
import { Breadcrumbs } from '@/app/components/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Guide du Visa Étudiant | Préparation et Conseils',
  description: 'Guide complet pour préparer votre demande de visa étudiant. Conseils pour l\'entretien, documents requis et étapes clés pour maximiser vos chances de succès.',
  keywords: 'visa étudiant, préparation visa, entretien visa, documents visa étudiant, study permit',
};

export default function GuideStudentVisa() {
  return (
    <div className="min-h-screen bg-white">
      <Breadcrumbs />
      
      <div className="container mx-auto px-4 py-8">
        <PageTitle className="text-4xl font-bold text-center mb-8">{"Guide Complet du Visa Étudiant"}</PageTitle>

        <div className="prose prose-lg max-w-4xl mx-auto">
          <FadeIn><h2><T>{"Préparer sa Demande de Visa"}</T></h2></FadeIn>
          <p>
            <T>{"La préparation d'une demande de visa étudiant nécessite une approche méthodique et une attention particulière aux détails. Voici un guide étape par étape pour maximiser vos chances de succès."}</T>
          </p>

          <FadeIn><h2><T>{"Documents Essentiels"}</T></h2></FadeIn>
          <ul>
            <li>
              <strong><T>{"Lettre d'Acceptation"}</T></strong> : <><T>{"Document officiel de l'établissement d'enseignement"}</T></></li>
            <li>
              <strong><T>{"Preuve de Moyens Financiers"}</T></strong> : <><T>{"Relevés bancaires, bourses, garanties financières"}</T></></li>
            <li>
              <strong><T>{"Passeport Valide"}</T></strong> : <><T>{"Validité couvrant la durée prévue des études"}</T></></li>
            <li>
              <strong><T>{"Formulaires Officiels"}</T></strong> : <><T>{"Correctement remplis et signés"}</T></></li>
          </ul>

          <FadeIn><h2><T>{"Préparation à l'Entretien"}</T></h2></FadeIn>
          <ol>
            <li>
              <strong><T>{"Connaître son Projet"}</T></strong> : <><T>{"Pouvoir expliquer clairement ses motivations et objectifs d'études"}</T></></li>
            <li>
              <strong><T>{"Maîtriser son Dossier"}</T></strong> : <><T>{"Connaître les détails de son programme et de l'établissement choisi"}</T></></li>
            <li>
              <strong><T>{"Préparer les Réponses"}</T></strong> : <><T>{"Anticiper les questions courantes sur le financement et les plans post-études"}</T></></li>
            <li>
              <strong><T>{"Attitude Professionnelle"}</T></strong> : <><T>{"Maintenir un comportement calme et professionnel"}</T></></li>
          </ol>

          <FadeIn><h2><T>{"Questions Fréquentes en Entretien"}</T></h2></FadeIn>
          <ul>
            <li><T>{"Pourquoi avoir choisi ce pays et cet établissement ?"}</T></li>
            <li><T>{"Comment financerez-vous vos études ?"}</T></li>
            <li><T>{"Quels sont vos projets après l'obtention de votre diplôme ?"}</T></li>
            <li><T>{"Avez-vous des liens avec votre pays d'origine ?"}</T></li>
          </ul>

          <FadeIn><h2><T>{"Conseils pour Réussir"}</T></h2></FadeIn>
          <ul>
            <li>
              <strong><T>{"Anticipation"}</T></strong> : <><T>{"Commencer les démarches au moins 3-4 mois à l'avance"}</T></></li>
            <li>
              <strong><T>{"Organisation"}</T></strong> : <><T>{"Tenir un dossier ordonné avec tous les documents"}</T></></li>
            <li>
              <strong><T>{"Authenticité"}</T></strong> : <><T>{"Rester honnête et cohérent dans ses réponses"}</T></></li>
            <li>
              <strong><T>{"Préparation"}</T></strong> : <><T>{"S'entraîner aux entretiens avec des simulations"}</T></></li>
          </ul>

          <FadeIn className="bg-violet-50 p-6 rounded-lg my-8">
            <h3 className="text-violet-800 font-semibold mb-4"><T>{"Préparez-vous Efficacement"}</T></h3>
            <p className="text-violet-900">
              <T>{"Utilisez notre simulateur d'entretien visa pour vous entraîner aux questions fréquemment posées. Notre outil utilise l'IA pour fournir des retours personnalisés et améliorer vos réponses."}</T>
            </p>
            <a
              href="/visa-interview" 
              className="inline-block mt-4 px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
            >
              <T>{"Simuler un Entretien"}</T>
            </a>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
