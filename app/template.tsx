'use client'

import { motion } from 'framer-motion'

// Transition douce à chaque changement de page.
// Opacité seulement : un transform casserait les éléments en position fixe.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
