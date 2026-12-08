'use client'

// Briques de motion design réutilisables pour les pages publiques.
import { useEffect, useRef, type ReactNode } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from 'framer-motion'
import Link from 'next/link'

export const ease = [0.22, 1, 0.36, 1] as const

/** Apparition au défilement, une seule fois. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
}

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease } },
}

/** Titre révélé mot par mot (fonctionne aussi en arabe : on coupe sur les espaces). */
export function WordReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <span>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block ${className ?? ''}`}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.8, delay: delay + i * 0.06, ease }}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/** Compteur animé quand il entre à l'écran. */
export function CountUp({ value, suffix = '', locale }: { value: number; suffix?: string; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || !inView) return
    const fmt = new Intl.NumberFormat(locale === 'ar' ? 'ar-DZ' : locale)
    if (reduce) {
      node.textContent = fmt.format(value) + suffix
      return
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease,
      onUpdate: (v) => {
        node.textContent = fmt.format(Math.round(v)) + suffix
      },
    })
    return () => controls.stop()
  }, [inView, value, suffix, locale, reduce])

  return <span ref={ref}>0{suffix}</span>
}

/** Bouton « magnétique » qui suit légèrement le curseur, avec reflet balayant. */
export function MagneticLink({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 20 })
  const sy = useSpring(y, { stiffness: 300, damping: 20 })

  return (
    <motion.div
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.25)
        y.set((e.clientY - r.top - r.height / 2) * 0.35)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
      whileTap={{ scale: 0.97 }}
      className="inline-flex"
    >
      <Link href={href} className={`shine relative overflow-hidden ${className ?? ''}`}>
        {children}
      </Link>
    </motion.div>
  )
}

/** Carte avec halo lumineux qui suit le curseur. */
export function SpotlightCard({ children, className, href }: { children: ReactNode; className?: string; href: string }) {
  const mx = useMotionValue(-200)
  const my = useMotionValue(-200)
  const background = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(75,108,168,0.14), transparent 70%)`

  return (
    <motion.div variants={staggerChild} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
      <Link
        href={href}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          mx.set(e.clientX - r.left)
          my.set(e.clientY - r.top)
        }}
        onMouseLeave={() => {
          mx.set(-200)
          my.set(-200)
        }}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-8 transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-[0_20px_50px_-20px_rgba(45,68,116,0.35)] ${className ?? ''}`}
      >
        <motion.span aria-hidden className="pointer-events-none absolute inset-0" style={{ background }} />
        <span className="relative flex h-full flex-col">{children}</span>
      </Link>
    </motion.div>
  )
}

/** Fond « aurore » animé + grille, derrière le hero. */
export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="hero-grid absolute inset-0" />
      <motion.div
        className="absolute -top-40 start-[-10%] h-[34rem] w-[34rem] rounded-full bg-brand-300/40 blur-[100px]"
        animate={{ x: [0, 80, -20, 0], y: [0, 40, 90, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -top-24 end-[-5%] h-[28rem] w-[28rem] rounded-full bg-sky-300/35 blur-[100px]"
        animate={{ x: [0, -60, 30, 0], y: [0, 70, 20, 0], scale: [1, 0.9, 1.1, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-10rem] start-1/3 h-[24rem] w-[24rem] rounded-full bg-indigo-300/30 blur-[110px]"
        animate={{ x: [0, 50, -50, 0], y: [0, -40, 10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-base-100" />
    </div>
  )
}
