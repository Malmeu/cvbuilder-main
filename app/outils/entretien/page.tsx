import type { Metadata } from 'next'
import JobInterviewTool from '../../components/outils/entretien/JobInterviewTool'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTitle } from '../../components/Animated'

export const metadata: Metadata = {
  title: 'Préparer son entretien d’embauche : questions et réponses | CV Diali',
  description: 'Les questions d’entretien d’embauche les plus fréquentes, ce que le recruteur attend, des réponses modèles et un entraînement corrigé.',
  alternates: { canonical: '/outils/entretien' },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-100 via-base-200 to-base-100">
      <Breadcrumbs />
      <div className="container mx-auto px-4 py-8 pb-20">
        <PageTitle className="mb-6 text-center text-4xl font-bold">Préparer mon entretien d’embauche</PageTitle>
        <JobInterviewTool />
      </div>
    </div>
  )
}
