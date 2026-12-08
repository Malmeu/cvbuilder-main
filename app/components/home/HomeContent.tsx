'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { motion, MotionConfig, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Check, Download, FileText, Languages, MapPin, MessageSquare, Palette, PenLine, Sparkles } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import CvMockup from './CvMockup'
import {
  Aurora,
  CountUp,
  MagneticLink,
  Reveal,
  SpotlightCard,
  WordReveal,
  ease,
  staggerChild,
  staggerParent,
} from './motion'

const formatMeta = [
  { href: '/builder', icon: FileText },
  { href: '/canadian-builder', icon: MapPin },
  { href: '/cv-europeen', icon: Languages },
]
const stepIcons = [PenLine, Palette, Download]

const Arrow = ({ className = '' }: { className?: string }) => (
  <ArrowRight
    className={`h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 ${className}`}
  />
)

function Hero() {
  const { t, locale } = useLanguage()
  const h = t.home
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section ref={ref} className="relative isolate overflow-hidden">
      <Aurora />
      <motion.div
        style={{ y, opacity }}
        className="mx-auto grid max-w-6xl items-center gap-16 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pb-28 lg:pt-24"
      >
        <div key={locale}>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="shine-badge relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-brand-200 bg-white/70 px-3.5 py-1.5 text-sm font-medium text-primary backdrop-blur"
          >
            <Sparkles className="h-4 w-4" />
            {h.eyebrow}
          </motion.p>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-base-content sm:text-5xl lg:text-[3.6rem]">
            <WordReveal text={h.titleLead} delay={0.1} />{' '}
            <span className="relative inline-block">
              <WordReveal text={h.titleAccent} delay={0.35} className="text-gradient" />
              <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2 start-0 h-3 w-full">
                <motion.path
                  d="M2 14 C 60 4, 140 4, 298 12"
                  fill="none"
                  stroke="url(#underline)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.9, duration: 0.9, ease }}
                />
                <defs>
                  <linearGradient id="underline" x1="0" x2="1">
                    <stop offset="0" stopColor="#4b6ca8" />
                    <stop offset="1" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7, ease }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-base-content/65"
          >
            {h.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.7, ease }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <MagneticLink
              href="/builder"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-medium text-primary-content shadow-[0_12px_30px_-10px_rgba(45,68,116,0.7)] transition-colors hover:bg-brand-800"
            >
              {h.ctaPrimary}
              <Arrow />
            </MagneticLink>
            <MagneticLink
              href="/canadian-builder"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-base-300 bg-white/70 px-6 py-3.5 text-sm font-medium text-base-content backdrop-blur transition-colors hover:border-base-content/30 hover:bg-white"
            >
              {h.ctaSecondary}
            </MagneticLink>
          </motion.div>

          <motion.ul
            variants={staggerParent}
            initial="hidden"
            animate="show"
            transition={{ delayChildren: 0.9 }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-base-content/60"
          >
            {h.perks.map((item) => (
              <motion.li key={item} variants={staggerChild} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                  <Check className="h-3.5 w-3.5 text-primary" />
                </span>
                {item}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <div className="hidden sm:block">
          <CvMockup />
        </div>
      </motion.div>
    </section>
  )
}

function Marquee() {
  const { t, dir } = useLanguage()
  const items = [...t.home.marquee, ...t.home.marquee]
  return (
    <div className="relative overflow-hidden border-y border-base-300/70 bg-base-200/50 py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <motion.div
        key={dir}
        className="flex w-max gap-12 whitespace-nowrap"
        animate={{ x: dir === 'rtl' ? ['0%', '50%'] : ['0%', '-50%'] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-12 text-lg font-medium text-base-content/45">
            {item}
            <span className="h-1.5 w-1.5 rounded-full bg-primary/40" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}

function Stats() {
  const { t, locale } = useLanguage()
  return (
    <section className="py-16">
      <motion.div
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        className="mx-auto grid max-w-4xl grid-cols-3 gap-6 px-4 text-center"
      >
        {t.home.stats.map((s) => (
          <motion.div key={s.label} variants={staggerChild}>
            <div className="text-gradient text-4xl font-semibold tabular-nums sm:text-5xl">
              <CountUp value={s.value} suffix={s.suffix} locale={locale} />
            </div>
            <div className="mt-2 text-sm text-base-content/55">{s.label}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

function Formats() {
  const { t } = useLanguage()
  const h = t.home
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{h.formatsTitle}</h2>
          <p className="mt-4 text-base-content/65">{h.formatsText}</p>
        </Reveal>

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {h.formats.map((format, i) => {
            const { href, icon: Icon } = formatMeta[i]
            return (
              <SpotlightCard key={href} href={href}>
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-sky-50 text-primary ring-1 ring-brand-100"
                >
                  <Icon className="h-5 w-5" />
                </motion.div>
                <h3 className="mt-6 text-xl font-semibold">{format.title}</h3>
                <p className="mt-2 text-base-content/65">{format.description}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-base-content/75">
                  {format.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-medium text-primary">
                  {h.start}
                  <Arrow />
                </span>
              </SpotlightCard>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

function Steps() {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 50%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section className="relative overflow-hidden border-y border-base-300/70 bg-base-200/60 py-24">
      <div ref={ref} className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.home.stepsTitle}</h2>
        </Reveal>

        <div className="relative mt-14">
          {/* Ligne de progression liée au défilement */}
          <div className="absolute inset-x-0 top-5 hidden h-px bg-base-300 md:block" />
          <motion.div
            style={{ scaleX: progress }}
            className="absolute inset-x-0 top-5 hidden h-px origin-left bg-gradient-to-r from-primary to-sky-400 md:block rtl:origin-right rtl:bg-gradient-to-l"
          />

          <div className="grid gap-12 md:grid-cols-3">
            {t.home.steps.map((step, index) => {
              const Icon = stepIcons[index]
              return (
                <Reveal key={step.title} delay={index * 0.15}>
                  <motion.div
                    whileInView={{ scale: [0.6, 1.15, 1] }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.25, duration: 0.6 }}
                    className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-base-300 bg-base-100 text-primary shadow-soft"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </motion.div>
                  <span className="mt-6 block text-sm font-semibold tabular-nums text-primary">0{index + 1}</span>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-base-content/65">{step.text}</p>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-white/70"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  )
}

function Visa() {
  const { t } = useLanguage()
  const h = t.home
  const bubble = (delay: number) => ({
    initial: { opacity: 0, y: 16, scale: 0.95 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true },
    transition: { delay, type: 'spring' as const, stiffness: 260, damping: 22 },
  })

  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative isolate grid items-center gap-12 overflow-hidden rounded-3xl bg-secondary px-8 py-12 text-secondary-content md:grid-cols-[1.2fr_1fr] md:px-14 md:py-16">
            <motion.div
              aria-hidden
              className="absolute -end-20 -top-20 -z-10 h-80 w-80 rounded-full bg-brand-500/40 blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              aria-hidden
              className="absolute -bottom-24 start-10 -z-10 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl"
              animate={{ scale: [1.1, 0.9, 1.1] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold tracking-tight">{h.visaTitle}</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-white/70">{h.visaText}</p>
              <div className="mt-8">
                <MagneticLink
                  href="/visa-interview"
                  className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-medium text-secondary transition-colors hover:bg-white/90"
                >
                  {h.visaCta}
                  <Arrow />
                </MagneticLink>
              </div>
            </div>

            <div className="space-y-3" aria-hidden>
              <motion.div {...bubble(0.2)} className="max-w-[85%] rounded-2xl rounded-ss-sm bg-white/10 px-4 py-3 text-sm ring-1 ring-white/10 backdrop-blur">
                {h.visaQuestion}
              </motion.div>
              <motion.div {...bubble(0.9)} className="ms-auto max-w-[85%] rounded-2xl rounded-se-sm bg-brand-500 px-4 py-3 text-sm shadow-lg">
                {h.visaAnswer}
              </motion.div>
              <motion.div {...bubble(1.6)} className="inline-flex rounded-2xl rounded-ss-sm bg-white/10 px-4 py-3.5 ring-1 ring-white/10">
                <TypingDots />
              </motion.div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Tips() {
  const { t } = useLanguage()
  const h = t.home
  return (
    <section className="pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="text-3xl font-semibold tracking-tight">{h.tipsTitle}</h2>
          <Link href="/guides/cv-canadien" className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            {h.tipsLink}
            <Arrow />
          </Link>
        </Reveal>
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-base-300 bg-base-300 md:grid-cols-3"
        >
          {h.tips.map((tip, i) => (
            <motion.div key={tip.title} variants={staggerChild} className="group relative bg-base-100 p-8 transition-colors hover:bg-brand-50/40">
              <span className="text-5xl font-semibold text-base-content/[0.06] transition-colors group-hover:text-primary/20">
                0{i + 1}
              </span>
              <h3 className="mt-2 font-semibold">{tip.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">{tip.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function FinalCta() {
  const { t } = useLanguage()
  const h = t.home
  return (
    <section className="relative isolate overflow-hidden border-t border-base-300/70 py-28">
      <div aria-hidden className="absolute inset-0 -z-10">
        {Array.from({ length: 14 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full bg-primary/20"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
            animate={{ y: [0, -30, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
          />
        ))}
        <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-200/40 blur-[120px]" />
      </div>
      <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          <span className="text-gradient">{h.finalTitle}</span>
        </h2>
        <p className="mt-5 text-lg text-base-content/65">{h.finalText}</p>
        <div className="mt-10 flex justify-center">
          <MagneticLink
            href="/builder"
            className="group inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-4 text-base font-medium text-primary-content shadow-[0_16px_40px_-12px_rgba(45,68,116,0.7)] transition-colors hover:bg-brand-800"
          >
            {h.ctaPrimary}
            <Arrow />
          </MagneticLink>
        </div>
        <p className="mt-12 text-sm text-base-content/50">
          {h.independent}{' '}
          <Link href="/boite-a-idees" className="underline underline-offset-4 hover:text-base-content">
            {h.suggest}
          </Link>{' '}
          ·{' '}
          <Link href="/donate" className="underline underline-offset-4 hover:text-base-content">
            {h.support}
          </Link>
        </p>
      </Reveal>
    </section>
  )
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-primary via-brand-400 to-sky-400 rtl:origin-right"
    />
  )
}

export default function HomeContent() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-base-100">
        <ScrollProgress />
        <Hero />
        <Marquee />
        <Stats />
        <Formats />
        <Steps />
        <Visa />
        <Tips />
        <FinalCta />
      </div>
    </MotionConfig>
  )
}
