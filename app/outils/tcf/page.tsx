import type { Metadata } from 'next'
import TcfTool from '../../components/outils/tcf/TcfTool'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTitle } from '../../components/Animated'

export const metadata: Metadata = {
  title: 'Préparation au TCF : test blanc et exercices gratuits | CV Diali',
  description: 'Test blanc TCF chronométré avec estimation du niveau CECRL, exercices de compréhension orale et écrite, grammaire, expression écrite et orale corrigées.',
  alternates: { canonical: '/outils/tcf' },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-base-100 via-base-200 to-base-100">
      <Breadcrumbs />
      <div className="container mx-auto px-4 py-8 pb-20">
        <PageTitle className="mb-6 text-center text-4xl font-bold">Préparation au TCF</PageTitle>
        <TcfTool />
      </div>
    </div>
  )
}
