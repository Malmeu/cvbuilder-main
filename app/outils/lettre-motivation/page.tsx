import type { Metadata } from 'next'
import CoverLetterTool from '../../components/outils/lettre/CoverLetterTool'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTitle } from '../../components/Animated'

export const metadata: Metadata = {
  title: 'Lettre de motivation gratuite en quelques minutes | CV Diali',
  description: 'Rédigez une lettre de motivation personnalisée en français ou en anglais : offre d’emploi, candidature spontanée, stage ou admission en études. Export PDF gratuit.',
  alternates: { canonical: '/outils/lettre-motivation' },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-100 via-base-200 to-base-100">
      <Breadcrumbs />
      <div className="container mx-auto px-4 py-8 pb-20">
        <PageTitle className="mb-6 text-center text-4xl font-bold">Lettre de motivation</PageTitle>
        <CoverLetterTool />
      </div>
    </div>
  )
}
