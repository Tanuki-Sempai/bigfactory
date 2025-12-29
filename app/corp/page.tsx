import Link from 'next/link';

export default function CorpPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Big Factory Corp
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            ASBL de développement culturel<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              Belge et international.
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            <span translate="no" className="notranslate">ASBL</span> Basée à Bruxelles
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            
            {/* Custom */}
            <div className="group bg-white/5 border border-white/10 hover:border-cyan-500/50 p-10 transition-all duration-300 rounded-lg backdrop-blur-sm">
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-3xl font-bold text-white">Custom</h3>
                <span className="text-4xl group-hover:scale-110 transition-transform">🎨</span>
              </div>
              <p className="text-white/80 leading-relaxed mb-4">
                Création d'œuvres personnalisées uniques qui reflètent votre identité.
              </p>
              <ul className="space-y-2 text-white/60 text-sm">
                <li>• Tableaux sur commande</li>
                <li>• Casquettes personnalisées</li>
                <li>• Accessoires de mode</li>
                <li>• Objets décoratifs</li>
              </ul>
            </div>

            {/* Graphisme */}
            <div className="group bg-white/5 border border-white/10 hover:border-cyan-500/50 p-10 transition-all duration-300 rounded-lg backdrop-blur-sm">
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-3xl font-bold text-white">Graphisme</h3>
                <span className="text-4xl group-hover:scale-110 transition-transform">✏️</span>
              </div>
              <p className="text-white/80 leading-relaxed mb-4">
                Design graphique et identité visuelle pour marquer les esprits.
              </p>
              <ul className="space-y-2 text-white/60 text-sm">
                <li>• Création de logos</li>
                <li>• Identité visuelle</li>
                <li>• Supports print & digital</li>
                <li>• Charte graphique</li>
              </ul>
            </div>

            {/* Vidéo */}
            <div className="group bg-white/5 border border-white/10 hover:border-cyan-500/50 p-10 transition-all duration-300 rounded-lg backdrop-blur-sm">
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-3xl font-bold text-white">Vidéo</h3>
                <span className="text-4xl group-hover:scale-110 transition-transform">🎬</span>
              </div>
              <p className="text-white/80 leading-relaxed mb-4">
                Montage vidéo professionnel et captation d'événements.
              </p>
              <ul className="space-y-2 text-white/60 text-sm">
                <li>• Montage vidéo</li>
                <li>• Motion design</li>
                <li>• Captation live</li>
                <li>• Post-production</li>
              </ul>
            </div>

            {/* Événements */}
            <div className="group bg-white/5 border border-white/10 hover:border-cyan-500/50 p-10 transition-all duration-300 rounded-lg backdrop-blur-sm">
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-3xl font-bold text-white">Événements</h3>
                <span className="text-4xl group-hover:scale-110 transition-transform">🎉</span>
              </div>
              <p className="text-white/80 leading-relaxed mb-4">
                Organisation complète de vos événements culturels.
              </p>
              <ul className="space-y-2 text-white/60 text-sm">
                <li>• Recherche de salles</li>
                <li>• Promotion & communication</li>
                <li>• Booking artistes</li>
                <li>• Captation photo/vidéo</li>
              </ul>
            </div>

          </div>

          {/* Accompagnement Section */}
          <div className="border-t border-white/10 pt-16 mt-8">
            <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 text-white p-12 rounded-lg backdrop-blur-sm">
              <div className="max-w-3xl mx-auto text-center">
                <h2 className="text-4xl font-bold mb-6">
                  Accompagnement d'artistes
                </h2>
                <p className="text-white/80 mb-8 text-lg leading-relaxed">
                  Nous accompagnons les artistes dans leur développement avec une approche 360° : 
                  création de site web, gestion des réseaux sociaux, consulting stratégique, 
                  coaching et développement de projets personnalisés.
                </p>
                <div className="flex flex-wrap justify-center gap-4 text-sm">
                  <span className="bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 rounded-full">Sites web</span>
                  <span className="bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 rounded-full">Social media</span>
                  <span className="bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 rounded-full">Consulting</span>
                  <span className="bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 rounded-full">Coaching</span>
                  <span className="bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 rounded-full">Stratégie digitale</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center bg-white/5 border border-cyan-500/30 backdrop-blur-sm p-16 rounded-lg">
          <h2 className="text-4xl font-bold mb-6 text-white">
            Un projet en tête ?
          </h2>
          <p className="text-white/60 mb-8 text-lg">
            Discutons ensemble de votre vision et donnons-lui vie
          </p>
          <Link 
            href="/contact"
            className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-12 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105"
          >
            Démarrer un projet
          </Link>
        </div>
      </section>

    </main>
  );
}