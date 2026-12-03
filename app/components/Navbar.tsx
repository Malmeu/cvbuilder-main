'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { LogOut, Menu, X } from 'lucide-react'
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
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Déconnexion réussie',
        description: 'À bientôt !',
      })
    }
  }

  const openAuthModal = (view: 'signin' | 'signup') => {
    setAuthView(view)
    setIsAuthModalOpen(true)
    setIsMenuOpen(false)
  }

  const navigation = [
    { name: 'CV Classique', href: '/builder' },
    { name: 'CV Canadien', href: '/canadian-builder' },
    { name: 'CV Européen', href: '/cv-europeen' },
    { name: 'Entretien visa', href: '/visa-interview' },
    ...(user ? [{ name: 'Tableau de bord', href: '/dashboard' }] : []),
  ]

  const isActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-40 border-b border-base-300/70 bg-base-100/90 backdrop-blur supports-[backdrop-filter]:bg-base-100/75">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2.5" aria-label="CV Diali, accueil">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-content">
              CV
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-base-content">
              Diali
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive(item.href)
                    ? 'font-medium text-base-content'
                    : 'text-base-content/60 hover:text-base-content'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-base-content/70 transition-colors hover:text-base-content"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          ) : (
            <>
              <button
                onClick={() => openAuthModal('signin')}
                className="rounded-md px-3 py-2 text-sm text-base-content/70 transition-colors hover:text-base-content"
              >
                Connexion
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-content transition-colors hover:bg-brand-800"
              >
                Créer un compte
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="inline-flex items-center justify-center rounded-md p-2 text-base-content/70 hover:bg-base-200 md:hidden"
          aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="border-t border-base-300/70 bg-base-100 md:hidden">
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
          </div>
          <div className="mx-auto flex max-w-6xl gap-2 border-t border-base-300/70 px-4 py-3">
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex-1 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content"
              >
                Déconnexion
              </button>
            ) : (
              <>
                <button
                  onClick={() => openAuthModal('signin')}
                  className="flex-1 rounded-md border border-base-300 px-3 py-2 text-sm text-base-content"
                >
                  Connexion
                </button>
                <button
                  onClick={() => openAuthModal('signup')}
                  className="flex-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-content"
                >
                  Créer un compte
                </button>
              </>
            )}
          </div>
        </div>
      )}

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
