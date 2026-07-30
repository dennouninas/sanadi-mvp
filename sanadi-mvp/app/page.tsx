import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-blue-600 mb-4">SANADI</h1>
          <p className="text-xl text-gray-600 mb-8">Plateforme de services à domicile</p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/connexion-prestataire">
              <button className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Espace Prestataire
              </button>
            </Link>
            <Link href="/connexion-famille">
              <button className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                Espace Famille
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}