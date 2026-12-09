'use client'

import { useTr } from '@/lib/i18n/useTr'

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { Lock, Mail } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'

interface SignInFormProps {
  onClose?: () => void
}

export default function SignInForm({ onClose }: SignInFormProps) {
  const tr = useTr()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClientComponentClient()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        toast({
          title: tr("Erreur"),
          description: error.message,
          variant: 'destructive',
        })
        return
      }

      router.refresh()
      
      // Vérifier le paramètre 'from' pour la redirection
      const searchParams = new URLSearchParams(window.location.search)
      const fromParam = searchParams.get('from')
      
      if (fromParam === '/builder') {
        router.push('/builder')
      } else {
        router.push('/dashboard')
      }
      
      onClose?.()
    } catch (error) {
      console.error('Erreur de connexion:', error)
      toast({
        title: tr("Erreur"),
        description: tr("Une erreur est survenue lors de la connexion"),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          {tr("Email")}
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="appearance-none block w-full ps-10 pe-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
            placeholder={tr("votre@email.com")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          {tr("Mot de passe")}
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="appearance-none block w-full ps-10 pe-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
            placeholder={tr("Votre mot de passe")}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
          />
          <label htmlFor="remember-me" className="ms-2 block text-sm text-gray-900">
            {tr("Se souvenir de moi")}
          </label>
        </div>

        <div className="text-sm">
          <a href="#" className="font-medium text-primary hover:text-primary/80">
            {tr("Mot de passe oublié ?")}
          </a>
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            tr('Se connecter')
          )}
        </button>
      </div>

      {/* Suppression du message d'inscription */}
    </form>
  )
}
