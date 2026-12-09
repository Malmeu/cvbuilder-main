'use client'

// Petites briques client pour traduire et animer les pages rendues côté serveur.
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useTr } from '@/lib/i18n/useTr'

const ease = [0.22, 1, 0.36, 1] as const

/** Texte français traduit selon la langue du visiteur : <T>Bonjour</T> */
export function T({ children }: { children: string }) {
  const tr = useTr()
  return <>{tr(children)}</>
}

/** Titre de page traduit, qui apparaît en glissant. */
export function PageTitle({ children, className, as = 'h1' }: { children: string; className?: string; as?: 'h1' | 'h2' }) {
  const tr = useTr()
  const Tag = as === 'h1' ? motion.h1 : motion.h2
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, ease }}
    >
      {tr(children)}
    </Tag>
  )
}

/** Bloc qui apparaît au défilement. */
export function FadeIn({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/** Liste dont les enfants apparaissent l'un après l'autre. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
      }}
    >
      {children}
    </motion.div>
  )
}
