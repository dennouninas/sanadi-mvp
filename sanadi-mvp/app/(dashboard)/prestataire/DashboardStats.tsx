interface DashboardStatsProps {
  missionsTotal: number
  aujourdhui: number
  rating: number
}

export default function DashboardStats({ missionsTotal, aujourdhui, rating }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white rounded-lg shadow p-4">
        <div className="text-sm text-gray-500">Missions disponibles</div>
        <div className="text-2xl font-bold text-gray-900">{missionsTotal}</div>
        <button className="text-blue-600 text-sm mt-2">Voir plus →</button>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <div className="text-sm text-gray-500">Missions d'aujourd'hui</div>
        <div className="text-2xl font-bold text-gray-900">{aujourdhui}</div>
        <button className="text-blue-600 text-sm mt-2">Voir plus →</button>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <div className="text-sm text-gray-500">Évaluation</div>
        <div className="text-2xl font-bold text-gray-900">{rating}</div>
        <div className="text-yellow-400 text-sm">★★★★★</div>
        <button className="text-blue-600 text-sm mt-2">Voir les avis →</button>
      </div>
    </div>
  )
}