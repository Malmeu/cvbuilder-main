'use client'

import { useTr } from '@/lib/i18n/useTr'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { locales, type Locale } from '@/lib/i18n/config'

import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { 
  User, 
  Settings as SettingsIcon, 
  Bell, 
  Lock, 
  Languages, 
  CreditCard, 
  Shield 
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { motion } from 'framer-motion'

export default function SettingsPage() {
  const tr = useTr()
  const { locale, setLocale, t } = useLanguage()
  const languageNames = t.language.names
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState({
    profile: false,
    email: false,
    password: false
  })
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const supabase = createClientComponentClient()
  const { toast } = useToast()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUser(user)
          setFormData({
            ...formData,
            name: user.user_metadata?.name || '',
            email: user.email || ''
          })
        }
      } catch (error) {
        console.error('Erreur de récupération de l\'utilisateur', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const handleUpdateProfile = async () => {
    if (!user) return

    try {
      const { error } = await supabase.auth.updateUser({
        data: { name: formData.name }
      })

      if (error) throw error

      toast({
        title: tr("Profil mis à jour"),
        description: tr("Vos informations ont été mises à jour avec succès"),
      })
      setEditMode({ ...editMode, profile: false })
    } catch (error: any) {
      toast({
        title: tr("Erreur"),
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleUpdateEmail = async () => {
    try {
      const { error } = await supabase.auth.updateUser({
        email: formData.email
      })

      if (error) throw error

      toast({
        title: tr("Email mis à jour"),
        description: tr("Un email de confirmation vous a été envoyé"),
      })
      setEditMode({ ...editMode, email: false })
    } catch (error: any) {
      toast({
        title: tr("Erreur"),
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleUpdatePassword = async () => {
    if (formData.newPassword !== formData.confirmPassword) {
      toast({
        title: tr("Erreur"),
        description: tr("Les mots de passe ne correspondent pas"),
        variant: 'destructive'
      })
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: formData.newPassword
      })

      if (error) throw error

      toast({
        title: tr("Mot de passe mis à jour"),
        description: tr("Votre mot de passe a été changé avec succès"),
      })
      setEditMode({ ...editMode, password: false })
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error: any) {
      toast({
        title: tr("Erreur"),
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[500px]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center">
          <SettingsIcon className="w-8 h-8 mr-3 text-primary" />
          {tr("Paramètres du compte")}
        </h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid md:grid-cols-2 gap-6"
      >
        {/* Profil */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center">
              <User className="w-6 h-6 mr-2 text-primary" />
              {tr("Informations personnelles")}
            </h2>
            <button 
              onClick={() => setEditMode({ ...editMode, profile: !editMode.profile })}
              className="text-sm text-primary hover:underline"
            >
              {editMode.profile ? 'Annuler' : 'Modifier'}
            </button>
          </div>

          {editMode.profile ? (
            <div className="space-y-4">
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={tr("Votre nom complet")}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button 
                onClick={handleUpdateProfile}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary/90"
              >
                {tr("Enregistrer")}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-600">{formData.name || tr('Non renseigné')}</p>
              <p className="text-sm text-gray-500">{formData.email}</p>
            </div>
          )}
        </div>

        {/* Email */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center">
              <Bell className="w-6 h-6 mr-2 text-primary" />
              {tr("Paramètres de communication")}
            </h2>
            <button 
              onClick={() => setEditMode({ ...editMode, email: !editMode.email })}
              className="text-sm text-primary hover:underline"
            >
              {editMode.email ? 'Annuler' : 'Modifier'}
            </button>
          </div>

          {editMode.email ? (
            <div className="space-y-4">
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder={tr("Nouvel email")}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button 
                onClick={handleUpdateEmail}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary/90"
              >
                {tr("Mettre à jour")}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-600">{tr("Notifications par email")}</p>
              <p className="text-sm text-gray-500">{tr("Activées")}</p>
            </div>
          )}
        </div>

        {/* Sécurité */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center">
              <Lock className="w-6 h-6 mr-2 text-primary" />
              {tr("Sécurité")}
            </h2>
            <button 
              onClick={() => setEditMode({ ...editMode, password: !editMode.password })}
              className="text-sm text-primary hover:underline"
            >
              {editMode.password ? 'Annuler' : 'Modifier'}
            </button>
          </div>

          {editMode.password ? (
            <div className="space-y-4">
              <input 
                type="password" 
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                placeholder={tr("Nouveau mot de passe")}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input 
                type="password" 
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder={tr("Confirmer le mot de passe")}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button 
                onClick={handleUpdatePassword}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary/90"
              >
                {tr("Changer le mot de passe")}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-600">{tr("Dernière modification")}</p>
              <p className="text-sm text-gray-500">{tr("Il y a moins de 30 jours")}</p>
            </div>
          )}
        </div>

        {/* Préférences */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-xl font-semibold flex items-center">
            <Languages className="w-6 h-6 mr-2 text-primary" />
            {tr("Préférences")}
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>{tr("Langue")}</span>
              <select
                className="px-3 py-1 border rounded-lg"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
              >
                {locales.map((code) => (
                  <option key={code} value={code}>{languageNames[code]}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span>{tr("Thème")}</span>
              <select className="px-3 py-1 border rounded-lg">
                <option>{tr("Clair")}</option>
                <option>{tr("Sombre")}</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-semibold flex items-center text-red-600">
          <Shield className="w-6 h-6 mr-2" />
          {tr("Zone de danger")}
        </h2>
        <div className="flex justify-between items-center">
          <div>
            <p className="font-medium">{tr("Supprimer le compte")}</p>
            <p className="text-sm text-red-600">{tr("Cette action est irréversible")}</p>
          </div>
          <button 
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            {tr("Supprimer mon compte")}
          </button>
        </div>
      </div>
    </div>
  )
}
