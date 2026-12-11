import type { Metadata } from 'next'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { PageTitle } from '../components/Animated'
import ToolsGrid from '../components/outils/ToolsGrid'

export const metadata: Metadata = {
  title: 'Outils gratuits pour votre candidature et votre visa | CV Diali',
  description:
    'Lettre de motivation, analyseur de CV, préparation au TCF, entretien d’embauche et entretien visa : des outils gratuits qui fonctionnent directement dans votre navigateur.',
  alternates: { canonical: '/outils' },
}

export default function OutilsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-100 via-base-200 to-base-100">
      <Breadcrumbs />
      <div className="container mx-auto px-4 py-8 pb-24">
        <PageTitle className="mb-4 text-center text-4xl font-bold sm:text-5xl">Boîte à outils</PageTitle>
        <ToolsGrid />
      </div>
    </div>
  )
}
