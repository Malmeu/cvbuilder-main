'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { LogOut, Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import LanguageSwitcher from './LanguageSwitcher'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import AuthModal from './auth/AuthModal'
import { useToast } from '../hooks/useToast'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [authView, setAuthView] = useState<'signin' | 'signup'>('signin')
  const [user, setUser] = useState<any>(null)
  const pathname = usePathname()
  const supabase = createClientComponentClient()
  const { toast } = useToast()
  const { t } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      toast({
        title: t.nav.error,
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: t.nav.signedOut,
        description: t.nav.seeYou,
      })
    }
  }

  const openAuthModal = (view: 'signin' | 'signup') => {
    setAuthView(view)
    setIsAuthModalOpen(true)
    setIsMenuOpen(false)
  }

  const navigation = [
    { name: t.nav.classic, href: '/builder' },
    { name: t.nav.canadian, href: '/canadian-builder' },
    { name: t.nav.european, href: '/cv-europeen' },
    { name: t.nav.tools, href: '/outils' },
    ...(user ? [{ name: t.nav.dashboard, href: '/dashboard' }] : []),
  ]

  const isActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? 'border-base-300/70 bg-base-100/80 shadow-[0_1px_12px_rgba(15,23,42,0.06)]'
          : 'border-transparent bg-base-100/40'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center md:flex-1">
          <Link href="/" className="flex items-center gap-2.5" aria-label={t.nav.home}>
            <motion.span whileHover={{ rotate: -8, scale: 1.08 }} transition={{ type: "spring", stiffness: 400, damping: 15 }} className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-content">
              CV
            </motion.span>
            <span className="text-[15px] font-semibold tracking-tight text-base-content">
              Diali
            </span>
          </Link>
        </div>

        <div className="hidden items-center justify-center gap-1 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-md px-3 py-2 text-sm transition-colors ${
                isActive(item.href)
                  ? 'font-medium text-base-content'
                  : 'text-base-content/60 hover:text-base-content'
              }`}
            >
              {isActive(item.href) && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              {item.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center justify-end gap-2 md:flex md:flex-1">
          <LanguageSwitcher />
          {user ? (
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-base-content/70 transition-colors hover:text-base-content"
            >
              <LogOut className="h-4 w-4 rtl:rotate-180" />
              {t.nav.signOut}
            </button>
          ) : (
            <>
              <button
                onClick={() => openAuthModal('signin')}
                className="rounded-md px-3 py-2 text-sm text-base-content/70 transition-colors hover:text-base-content"
              >
                {t.nav.signIn}
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-content transition-colors hover:bg-brand-800"
              >
                {t.nav.signUp}
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="inline-flex items-center justify-center rounded-md p-2 text-base-content/70 hover:bg-base-200 md:hidden"
          aria-label={isMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
      {isMenuOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden border-t border-base-300/70 bg-base-100 md:hidden"
        >
          <div className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-md px-3 py-2 text-sm ${
                  isActive(item.href)
                    ? 'bg-base-200 font-medium text-base-content'
                    : 'text-base-content/70 hover:bg-base-200'
                }`}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-2">
              <LanguageSwitcher compact />
            </div>
          </div>
          <div className="mx-auto flex max-w-6xl gap-2 border-t border-base-300/70 px-4 py-3">
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex-1 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content"
              >
                {t.nav.signOut}
              </button>
            ) : (
              <>
                <button
                  onClick={() => openAuthModal('signin')}
                  className="flex-1 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content"
                >
                  {t.nav.signIn}
                </button>
                <button
                  onClick={() => openAuthModal('signup')}
                  className="flex-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-content"
                >
                  {t.nav.signUp}
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          defaultView={authView}
        />
      )}
    </header>
  )
}
