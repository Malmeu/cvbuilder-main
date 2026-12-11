'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Briefcase, FileText, GraduationCap, MessagesSquare, ScanSearch, ShieldCheck } from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'

const ease = [0.22, 1, 0.36, 1] as const

const tools = [
  {
    href: '/outils/lettre-motivation',
    icon: FileText,
    title: 'Lettre de motivation',
    text: 'Une lettre personnalisée en quelques minutes, en français ou en anglais, à modifier et télécharger en PDF.',
    tag: 'Candidature',
  },
  {
    href: '/outils/analyseur-cv',
    icon: ScanSearch,
    title: 'Analyseur de CV',
    text: 'Un score sur 100, la lecture par les logiciels de recrutement et les mots-clés de l’offre visée.',
    tag: 'Candidature',
  },
  {
    href: '/outils/entretien',
    icon: Briefcase,
    title: 'Entretien d’embauche',
    text: 'Les questions probables selon votre secteur, des réponses modèles et un entraînement corrigé.',
    tag: 'Entretien',
  },
  {
    href: '/outils/tcf',
    icon: GraduationCap,
    title: 'Préparation au TCF',
    text: 'Test blanc chronométré avec niveau CECRL estimé, et exercices corrigés dans les cinq épreuves.',
    tag: 'Langue',
  },
  {
    href: '/visa-interview',
    icon: MessagesSquare,
    title: 'Simulateur d’entretien visa',
    text: 'Un agent consulaire virtuel vous interroge et analyse chacune de vos réponses.',
    tag: 'Visa',
  },
]

export default function ToolsGrid() {
  const tr = useTr()
  return (
    <div className="mx-auto max-w-5xl">
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="mx-auto mb-4 max-w-2xl text-center text-lg text-base-content/65"
      >
        {tr('Tout ce qu’il faut pour préparer votre candidature, votre test de langue et vos entretiens.')}
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-12 flex items-center justify-center gap-2 text-sm text-base-content/55"
      >
        <ShieldCheck className="h-4 w-4 text-primary" /> {tr('Gratuit, sans inscription. Vos données restent sur votre appareil.')}
      </motion.p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool, i) => (
          <motion.div
            key={tool.href}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.7, ease }}
            whileHover={{ y: -6 }}
            className={i === 0 ? 'lg:col-span-2' : ''}
          >
            <Link
              href={tool.href}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-6 transition-shadow hover:shadow-[0_30px_60px_-30px_rgba(22,32,52,0.45)]"
            >
              <div className="pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                  <tool.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-base-200 px-2.5 py-0.5 text-xs text-base-content/60">{tr(tool.tag)}</span>
              </div>
              <h2 className="mt-5 text-xl font-semibold">{tr(tool.title)}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-base-content/65">{tr(tool.text)}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                {tr('Ouvrir l’outil')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
