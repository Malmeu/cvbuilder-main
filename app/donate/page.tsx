'use client'

import { useTr } from '@/lib/i18n/useTr'

import { 
  Coffee, 
  Heart, 
  Server, 
  DollarSign, 
  Shield, 
  Zap 
} from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function DonatePage() {
  const tr = useTr()
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 text-transparent bg-clip-text">
            {tr("Soutenez CVDiali")}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {tr("Un projet communautaire pour démocratiser l'accès aux outils de carrière et d'immigration")}
          </p>
        </motion.div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 mb-8">
          <div className="flex items-center mb-6">
            <Coffee className="w-8 h-8 text-purple-600 me-4" />
            <h2 className="text-2xl font-semibold text-gray-800">
              {tr("Pourquoi faire un don ?")}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-xl">
              <Server className="w-10 h-10 text-blue-500 mb-4" />
              <h3 className="font-semibold text-lg mb-2">{tr("Coûts des APIs IA")}</h3>
              <p className="text-gray-600">
                {tr("Chaque outil utilise des APIs d'intelligence artificielle qui ont un coût réel. Vos dons aident à maintenir ces services et à garder le site gratuit.")}
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl">
              <Heart className="w-10 h-10 text-red-500 mb-4" />
              <h3 className="font-semibold text-lg mb-2">{tr("Développement Continu")}</h3>
              <p className="text-gray-600">
                {tr("Soutenez le développement de nouveaux outils, l'amélioration continue et le maintien de l'infrastructure du site.")}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 mb-8">
          <div className="flex items-center mb-6">
            <Shield className="w-8 h-8 text-green-600 me-4" />
            <h2 className="text-2xl font-semibold text-gray-800">
              {tr("Transparence et Engagement")}
            </h2>
          </div>

          <div className="space-y-4 text-gray-700">
            <p>
              {tr("CVDiali est et restera")} <strong>{tr("100% gratuit")}</strong>. {tr("Les dons ne sont")} <strong>{tr("jamais obligatoires")}</strong>. {tr("Ils sont simplement une façon pour la communauté de soutenir un projet open-source.")}
            </p>
            <div>
              {tr("Chaque don aide à :")}
              <ul className="list-disc list-inside ps-4 mt-2">
                <li>{tr("Maintenir les services IA")}</li>
                <li>{tr("Développer de nouveaux outils")}</li>
                <li>{tr("Améliorer l'expérience utilisateur")}</li>
                <li>{tr("Garder le site accessible à tous")}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center mb-6">
            <DollarSign className="w-8 h-8 text-emerald-600 me-4" />
            <h2 className="text-2xl font-semibold text-gray-800">
              {tr("Options de Don")}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="font-semibold text-lg mb-4">Baridi Mob</h3>
              <p className="text-gray-600 mb-4">
                {tr("Numéro de compte :")} <strong dir="ltr">XXXX XXXX XXXX XXXX</strong>
              </p>
              <button 
                className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
                onClick={() => navigator.clipboard.writeText('XXXX XXXX XXXX XXXX')}
              >
                {tr("Copier le numéro")}
              </button>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="font-semibold text-lg mb-4">Wise</h3>
              <p className="text-gray-600 mb-4">
                {tr("Numéro de compte :")} <strong dir="ltr">YYYY YYYY YYYY YYYY</strong>
              </p>
              <button 
                className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
                onClick={() => navigator.clipboard.writeText('YYYY YYYY YYYY YYYY')}
              >
                {tr("Copier le numéro")}
              </button>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 italic">
              <Zap className="inline-block w-4 h-4 mr-2 text-yellow-500" />
              {tr("D'autres options de paiement seront bientôt disponibles")}
            </p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 mb-4">
            {tr("Merci de soutenir CVDiali et sa mission de démocratisation des outils professionnels !")}
          </p>
          <Link 
            href="/" 
            className={cn(buttonVariants({ variant: 'default' }), 'inline-flex items-center')}
          >
            {tr("Retour à l'accueil")}
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
