'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import DashboardStats from '@/components/prestataire/DashboardStats'
import MissionCard from '@/components/prestataire/MissionCard'

interface Mission {
  id: string
  service: string
  adresse: string
  date_mission: string
  heure_debut: string
  prix: number
  statut: string
  duree_minutes: number
  client_id?: string
  notes_supplementaires?: string
}

interface PrestataireProfile {
  id: string
  user_id: string
  service: string
  experience: string
  diplome: string
  rating: number
  total_missions: number
  is_available: boolean
}

export default function AccueilPrestataire() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [prestataire, setPrestataire] = useState<PrestataireProfile | null>(null)
  const [missionsDisponibles, setMissionsDisponibles] = useState<Mission[]>([])
  const [missionsAujourdhui, setMissionsAujourdhui] = useState<Mission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        
        if (userError || !user) {
          console.error('Erreur utilisateur:', userError)
          router.push('/connexion-prestataire')
          return
        }

        setUser(user)
        await loadData(user.id)
      } catch (err) {
        console.error('Erreur:', err)
        setError('Une erreur est survenue')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router])

  const loadData = async (userId: string) => {
    try {
      // Récupérer le profil prestataire
      const { data: prestataireData, error: prestataireError } = await supabase
        .from('prestataires')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (prestataireError) {
        console.error('Erreur chargement prestataire:', prestataireError)
        return
      }

      setPrestataire(prestataireData)

      if (prestataireData) {
        // Récupérer les missions disponibles
        const { data: disponiblesData, error: disponiblesError } = await supabase
          .from('missions')
          .select('*')
          .eq('statut', 'disponible')
          .order('date_mission', { ascending: true })
          .order('heure_debut', { ascending: true })
          .limit(8)

        if (!disponiblesError) {
          setMissionsDisponibles(disponiblesData || [])
        }

        // Récupérer les missions d'aujourd'hui du prestataire
        const today = new Date().toISOString().split('T')[0]
        const { data: todayData, error: todayError } = await supabase
          .from('missions')
          .select('*')
          .eq('prestataire_id', prestataireData.id)
          .eq('date_mission', today)
          .in('statut', ['acceptée', 'en_cours'])
          .order('heure_debut', { ascending: true })

        if (!todayError) {
          setMissionsAujourdhui(todayData || [])
        }
      }
    } catch (err) {
      console.error('Erreur chargement données:', err)
      setError('Impossible de charger les données')
    }
  }

  const handleRefresh = () => {
    setLoading(true)
    if (user) {
      loadData(user.id).finally(() => setLoading(false))
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Chargement de votre espace...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">⚠️</div>
          <p className="text-gray-800">{error}</p>
          <button
            onClick={handleRefresh}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  const userFirstName = user?.user_metadata?.first_name || 
                         user?.email?.split('@')[0] || 
                         'Prestataire'

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* En-tête avec fond bleu */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold">
                Bonjour, {userFirstName} 👋
              </h1>
              <p className="text-blue-100 mt-1">
                Prêt à accompagner et à faire la différence aujourd'hui.
              </p>
            </div>
            <button
              onClick={handleRefresh}
              className="p-2 bg-blue-500 bg-opacity-30 rounded-lg hover:bg-opacity-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          {/* Statistiques */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">{missionsDisponibles.length}</div>
              <div className="text-sm text-blue-100">Missions disponibles</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">{missionsAujourdhui.length}</div>
              <div className="text-sm text-blue-100">Missions aujourd'hui</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold flex items-center">
                {prestataire?.rating || '4.9'}
                <span className="ml-1 text-yellow-300">★</span>
              </div>
              <div className="text-sm text-blue-100">Évaluation</div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Section des spécialités */}
        {prestataire && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <h2 className="text-sm font-medium text-gray-500">Votre spécialité</h2>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{prestataire.service}</p>
                <p className="text-sm text-gray-500">
                  {prestataire.experience} • {prestataire.diplome}
                </p>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                Disponible
              </span>
            </div>
          </div>
        )}

        {/* Missions d'aujourd'hui */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Missions d'aujourd'hui
              {missionsAujourdhui.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({missionsAujourdhui.length})
                </span>
              )}
            </h2>
            {missionsAujourdhui.length > 0 && (
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Voir toutes →
              </button>
            )}
          </div>

          {missionsAujourdhui.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-gray-600">Aucune mission prévue aujourd'hui</p>
              <p className="text-sm text-gray-400 mt-1">Consultez les missions disponibles ci-dessous</p>
            </div>
          ) : (
            <div className="space-y-3">
              {missionsAujourdhui.map((mission) => (
                <MissionCard key={mission.id} mission={mission} type="today" />
              ))}
            </div>
          )}
        </section>

        {/* Missions disponibles */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Missions disponibles
              {missionsDisponibles.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({missionsDisponibles.length})
                </span>
              )}
            </h2>
            {missionsDisponibles.length > 0 && (
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Voir toutes →
              </button>
            )}
          </div>

          {missionsDisponibles.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-gray-600">Aucune mission disponible pour le moment</p>
              <p className="text-sm text-gray-400 mt-1">Revenez plus tard, de nouvelles missions seront ajoutées</p>
            </div>
          ) : (
            <div className="space-y-3">
              {missionsDisponibles.slice(0, 5).map((mission) => (
                <MissionCard key={mission.id} mission={mission} type="available" />
              ))}
              {missionsDisponibles.length > 5 && (
                <button className="w-full py-3 text-center text-blue-600 hover:text-blue-700 text-sm font-medium border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-300 transition-colors">
                  Voir toutes les {missionsDisponibles.length} missions
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Barre de navigation mobile */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-2">
            <button className="flex flex-col items-center py-1 px-3 text-blue-600">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-xs mt-1">Accueil</span>
            </button>
            <button className="flex flex-col items-center py-1 px-3 text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="text-xs mt-1">Missions</span>
            </button>
            <button className="flex flex-col items-center py-1 px-3 text-gray-400 hover:text-gray-600 relative">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-xs mt-1">Messages</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="flex flex-col items-center py-1 px-3 text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-xs mt-1">Profil</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  )
}