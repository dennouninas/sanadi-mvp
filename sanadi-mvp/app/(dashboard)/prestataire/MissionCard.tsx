import { supabase } from '@/lib/supabase/client'

interface MissionCardProps {
  mission: {
    id: string
    service: string
    adresse: string
    date_mission: string
    heure_debut: string
    prix: number
    statut: string
    duree_minutes: number
  }
  type: 'today' | 'available'
}

export default function MissionCard({ mission, type }: MissionCardProps) {
  const handleAccept = async () => {
    const { error } = await supabase
      .from('missions')
      .update({ statut: 'acceptée' })
      .eq('id', mission.id)
    
    if (!error) {
      window.location.reload()
    }
  }

  const statutLabels = {
    'disponible': 'Disponible',
    'acceptée': 'En cours',
    'en_cours': 'En cours',
    'terminée': 'Terminée'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-gray-900">{mission.service}</h3>
          <p className="text-sm text-gray-500">{mission.adresse}</p>
          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
            <span>{mission.date_mission} - {mission.heure_debut}</span>
            <span>{mission.duree_minutes} min</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-gray-900">{mission.prix} DZD</div>
          {type === 'available' ? (
            <button
              onClick={handleAccept}
              className="mt-2 px-4 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
            >
              Accepter
            </button>
          ) : (
            <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {statutLabels[mission.statut as keyof typeof statutLabels] || mission.statut}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}