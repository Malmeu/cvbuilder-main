'use client'

// Maquette de CV en 3D qui « s'écrit » toute seule et s'incline avec la souris.
import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { BadgeCheck, FileDown, MousePointer2 } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { ease } from './motion'

function Typewriter({ text, delay }: { text: string; delay: number }) {
  const reduce = useReducedMotion()
  const [count, setCount] = useState(reduce ? text.length : 0)

  useEffect(() => {
    if (reduce) {
      setCount(text.length)
      return
    }
    setCount(0)
    let i = 0
    let interval: ReturnType<typeof setInterval>
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1
        setCount(i)
        if (i >= text.length) clearInterval(interval)
      }, 55)
    }, delay * 1000)
    return () => {
      clearTimeout(start)
      clearInterval(interval)
    }
  }, [text, delay, reduce])

  return (
    <span>
      {text.slice(0, count)}
      <motion.span
        className="ms-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-primary"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.9, repeat: Infinity }}
      />
    </span>
  )
}

function Bar({ w, delay, className = 'bg-base-200' }: { w: string; delay: number; className?: string }) {
  return (
    <motion.div
      className={`h-2 rounded ${className} origin-left rtl:origin-right`}
      style={{ width: w }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.7, delay, ease }}
    />
  )
}

export default function CvMockup() {
  const { t, locale } = useLanguage()
  const m = t.home.mock
  const reduce = useReducedMotion()

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-12, 12]), { stiffness: 150, damping: 18 })
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), { stiffness: 150, damping: 18 })
  const glare = useTransform(px, (v) => `linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.55) ${(v + 0.5) * 100}%, transparent 70%)`)

  const d = 0.6 // départ de l'animation, après le titre

  return (
    <div
      className="relative mx-auto w-full max-w-md [perspective:1400px]"
      onMouseMove={(e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width - 0.5)
        py.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        px.set(0)
        py.set(0)
      }}
    >
      <motion.div
        key={locale}
        initial={{ opacity: 0, y: 40, rotateX: 18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, ease }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative"
      >
        {/* Feuilles empilées derrière */}
        <div aria-hidden className="absolute inset-0 translate-x-5 translate-y-5 rotate-3 rounded-2xl border border-base-300 bg-base-100/70 rtl:-translate-x-5 rtl:-rotate-3" />
        <div aria-hidden className="absolute inset-0 translate-x-2.5 translate-y-2.5 rotate-[1.5deg] rounded-2xl border border-base-300 bg-base-100/85 rtl:-translate-x-2.5 rtl:-rotate-[1.5deg]" />

        <div aria-hidden className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-8 shadow-[0_40px_80px_-30px_rgba(22,32,52,0.45)]">
          {/* Reflet */}
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{ background: glare }}
          />

          <div className="flex items-start justify-between gap-6 border-b border-base-300 pb-6">
            <div className="flex items-center gap-3">
              <motion.div
                className="h-12 w-12 shrink-0 rounded-full bg-gradient-to-br from-brand-400 to-sky-400"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: d, stiffness: 260, damping: 16 }}
              />
              <div className="space-y-1">
                <div className="text-base font-semibold text-base-content">
                  <Typewriter text={m.name} delay={d + 0.2} />
                </div>
                <motion.div
                  className="text-xs font-medium text-primary"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: d + 1.2 }}
                >
                  {m.role}
                </motion.div>
              </div>
            </div>
            <div className="space-y-1.5 pt-1">
              <Bar w="5rem" delay={d + 0.4} className="ms-auto bg-base-300" />
              <Bar w="4rem" delay={d + 0.5} className="ms-auto bg-base-300" />
              <Bar w="3.5rem" delay={d + 0.6} className="ms-auto bg-base-300" />
            </div>
          </div>

          {[m.experience, m.education].map((section, s) => (
            <div key={section} className="mt-6">
              <motion.div
                className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: d + 0.8 + s * 0.6 }}
              >
                {section}
              </motion.div>
              {(s === 0 ? [0, 1] : [0]).map((i) => {
                const base = d + 0.9 + s * 0.6 + i * 0.25
                return (
                  <div key={i} className="mb-4 space-y-2">
                    <div className="flex justify-between">
                      <Bar w="9rem" delay={base} className="h-2.5 bg-base-content/70" />
                      <Bar w="3.5rem" delay={base + 0.05} className="bg-base-300" />
                    </div>
                    <Bar w="100%" delay={base + 0.1} />
                    <Bar w="92%" delay={base + 0.15} />
                    <Bar w="75%" delay={base + 0.2} />
                  </div>
                )
              })}
            </div>
          ))}

          <div className="mt-6">
            <motion.div
              className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: d + 2.2 }}
            >
              {m.skills}
            </motion.div>
            <div className="flex flex-wrap gap-2">
              {m.skillList.map((skill, i) => (
                <motion.span
                  key={skill}
                  className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', delay: d + 2.3 + i * 0.1, stiffness: 400, damping: 14 }}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </div>
        </div>

        {/* Badges flottants, détachés en profondeur */}
        <motion.div
          className="absolute -end-6 top-10 flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 shadow-lg"
          style={{ z: 60 }}
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
          transition={{
            opacity: { delay: d + 2.9 },
            scale: { delay: d + 2.9, type: 'spring' },
            y: { delay: d + 3.2, duration: 4, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <BadgeCheck className="h-4 w-4" />
          {m.atsBadge}
        </motion.div>

        <motion.div
          className="absolute -start-8 -bottom-6 flex items-center gap-2 rounded-xl border border-base-300 bg-white px-3.5 py-2.5 text-xs font-medium text-base-content shadow-lg"
          style={{ z: 80 }}
          initial={{ opacity: 0, scale: 0.6, x: -10 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: [0, 8, 0] }}
          transition={{
            opacity: { delay: d + 3.2 },
            scale: { delay: d + 3.2, type: 'spring' },
            x: { delay: d + 3.2 },
            y: { delay: d + 3.5, duration: 5, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-content">
            <FileDown className="h-4 w-4" />
          </span>
          {m.pdfBadge}
        </motion.div>

        {/* Curseur qui « remplit » le CV */}
        {!reduce && (
          <motion.div
            className="absolute start-1/2 top-1/3 text-base-content drop-shadow"
            style={{ z: 100 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 1, 0], x: [0, 60, -40, 30, 90], y: [0, 40, 120, 200, 240] }}
            transition={{ delay: d + 0.3, duration: 3.4, ease: 'easeInOut' }}
          >
            <MousePointer2 className="h-5 w-5 fill-white rtl:-scale-x-100" />
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
