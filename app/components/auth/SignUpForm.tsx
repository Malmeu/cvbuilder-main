'use client'

import { useTr } from '@/lib/i18n/useTr'

import { useState } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { wilayas } from '../../data/wilayas'
import { useToast } from '../../hooks/useToast'

interface SignUpFormProps {
  onClose?: () => void
}

export default function SignUpForm({ onClose }: SignUpFormProps) {
  const tr = useTr()
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClientComponentClient()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const firstName = formData.get('firstName') as string
    const lastName = formData.get('lastName') as string
    const phone = formData.get('phone') as string
    const wilaya = formData.get('wilaya') as string

    try {
      // Créer le compte utilisateur
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      })

      if (authError) throw authError

      if (authData.user) {
        // Créer le profil utilisateur
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            id: authData.user.id,
            email,
            first_name: firstName,
            last_name: lastName,
            phone,
            wilaya,
          })

        if (profileError) throw profileError

        toast({
          title: tr("Compte créé avec succès"),
          description: tr("Veuillez vérifier votre email pour activer votre compte"),
        })

        router.push('/auth/verify')
        onClose?.()
      }
    } catch (err: any) {
      toast({
        title: tr("Erreur"),
        description: err.message || 'Une erreur est survenue',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-black">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
            {tr("Prénom")}
          </label>
          <div className="relative">
            <User className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              className="mt-1 block w-full ps-10 pe-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
              placeholder={tr("Votre prénom")}
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
            {tr("Nom")}
          </label>
          <div className="relative">
            <User className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              className="mt-1 block w-full ps-10 pe-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
              placeholder={tr("Votre nom")}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          {tr("Email")}
        </label>
        <div className="relative">
          <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
          <input
            id="email"
            name="email"
            type="email"
            required
            className="mt-1 block w-full ps-10 pe-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
            placeholder={tr("votre@email.com")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          {tr("Mot de passe")}
        </label>
        <div className="relative">
          <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            className="mt-1 block w-full ps-10 pe-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
            placeholder={tr("Minimum 6 caractères")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          {tr("Téléphone")}
        </label>
        <div className="relative">
          <Phone className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
          <input
            id="phone"
            name="phone"
            type="tel"
            className="mt-1 block w-full ps-10 pe-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
            placeholder={tr("Votre numéro de téléphone")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="wilaya" className="block text-sm font-medium text-gray-700 mb-2">
          {tr("Wilaya")}
        </label>
        <select
          id="wilaya"
          name="wilaya"
          required
          className="mt-1 block w-full pr-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
        >
          <option value="">{tr("Sélectionnez votre wilaya")}</option>
          {wilayas.map((wilaya) => (
            <option key={wilaya} value={wilaya}>
              {wilaya}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 rounded-xl bg-primary text-primary-content font-medium
          hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? tr("Création du compte...") : tr("Créer mon compte")}
      </button>
    </form>
  )
}
