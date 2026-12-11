import type { Metadata } from 'next'
import CvAnalyzerTool from '../../components/outils/cv/CvAnalyzerTool'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTitle } from '../../components/Animated'

export const metadata: Metadata = {
  title: 'Analyseur de CV gratuit : score ATS et recommandations | CV Diali',
  description: 'Analysez votre CV comme un recruteur : structure, impact, lisibilité par les ATS et mots-clés de l’offre d’emploi. Gratuit, sans inscription.',
  alternates: { canonical: '/outils/analyseur-cv' },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-100 via-base-200 to-base-100">
      <Breadcrumbs />
      <div className="container mx-auto px-4 py-8 pb-20">
        <PageTitle className="mb-6 text-center text-4xl font-bold">Analyseur de CV</PageTitle>
        <CvAnalyzerTool />
      </div>
    </div>
  )
}
