'use client'

import { useTr } from '@/lib/i18n/useTr'

import CVList from '../../components/dashboard/CVList'

export default function CVsPage() {
  const tr = useTr()
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{tr("Mes CV")}</h1>
      <CVList />
    </div>
  )
}
