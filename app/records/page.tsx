import Link from 'next/link';

export default function RecordsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-red-400 text-sm font-bold tracking-widest uppercase border-2 border-red-400/50 px-4 py-2 bg-white/5 rounded-full">
              Big Factory Records
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Votre son,<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-500">
              notre passion
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            <span translate="no" className="notranslate">ASBL</span> Française basée à Paris
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-red-400 to-red-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Services Grid */}
          <div className="mb-16">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Nos Services</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Composition */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-red-500/50 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition-colors">Composition</h3>
                    <p className="text-white/60 text-sm mt-1">Création musicale</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🎵</span>
                </div>
                <p className="text-white/80 text-sm">
                  Création musicale originale sur mesure pour vos projets. Du concept à la réalisation finale.
                </p>
              </div>

              {/* Production */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-red-500/50 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition-colors">Production</h3>
                    <p className="text-white/60 text-sm mt-1">Direction artistique</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🎚️</span>
                </div>
                <p className="text-white/80 text-sm">
                  Direction artistique complète et production professionnelle en studio.
                </p>
              </div>

              {/* Mix & Master */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-red-500/50 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition-colors">Mix & Master</h3>
                    <p className="text-white/60 text-sm mt-1">Finalisation</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🎧</span>
                </div>
                <p className="text-white/80 text-sm">
                  Finalisation professionnelle de vos morceaux avec un son prêt pour la diffusion.
                </p>
              </div>

              {/* Placement */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-red-500/50 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-red-400 transition-colors">Placement</h3>
                    <p className="text-white/60 text-sm mt-1">Booking & Festival</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🎤</span>
                </div>
                <p className="text-white/80 text-sm">
                  Développement de carrière et booking pour concerts et festivals.
                </p>
              </div>

            </div>
          </div>

          {/* Process Section */}
          <div className="mb-16 pb-16 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Notre Processus</p>
            <div className="bg-gradient-to-br from-red-600/20 to-red-800/20 border border-red-500/30 rounded-xl p-12 backdrop-blur-sm hover:border-red-500/50 transition-colors duration-300">
              <h2 className="text-3xl font-bold text-center mb-12 text-white">
                Du concept à la <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-500">diffusion</span>
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg shadow-red-500/20">
                    1
                  </div>
                  <h4 className="text-lg font-bold mb-2 text-white">Écoute</h4>
                  <p className="text-white/60 text-sm">
                    Analyse de votre projet et de vos besoins
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg shadow-red-500/20">
                    2
                  </div>
                  <h4 className="text-lg font-bold mb-2 text-white">Création</h4>
                  <p className="text-white/60 text-sm">
                    Production et enregistrement en studio
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg shadow-red-500/20">
                    3
                  </div>
                  <h4 className="text-lg font-bold mb-2 text-white">Finalisation</h4>
                  <p className="text-white/60 text-sm">
                    Mix, mastering et ajustements
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg shadow-red-500/20">
                    4
                  </div>
                  <h4 className="text-lg font-bold mb-2 text-white">Diffusion</h4>
                  <p className="text-white/60 text-sm">
                    Placement et promotion de votre son
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-white/5 backdrop-blur-sm border border-red-500/30 rounded-xl p-12 hover:border-red-500/50 transition-colors duration-300">
            <h2 className="text-4xl font-bold mb-4 text-white">
              Prêt à créer votre prochain hit ?
            </h2>
            <p className="text-white/60 mb-8 text-lg">
              Réservez une session studio ou discutons de votre projet musical
            </p>
            <Link 
              href="/contact"
              className="inline-block bg-red-600 hover:bg-red-700 text-white px-12 py-3 rounded-lg font-bold transition-all duration-300 shadow-lg hover:shadow-red-500/25"
            >
              Réserver une session
            </Link>
          </div>

        </div>
      </section>

    </main>
  );
}