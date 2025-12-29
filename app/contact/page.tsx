'use client';

import { useState } from 'react';

type Country = 'be' | 'fr';

const MAPS: Record<Country, string> = {
  be: "https://www.google.com/maps?q=Boulevard+de+l'Empereur+10,+1000+Bruxelles&output=embed",
  fr: 'https://www.google.com/maps?q=3+rue+Francis+Picabia,+74020+Paris&output=embed',
};

const CONTACTS: Record<Country, { address: string; phone: string; email: string }> = {
  be: {
    address: "Boulevard de l'Empereur 10, 1000 Bruxelles",
    phone: "+32 123 45 67 89",
    email: "bigfactory.corp@gmail.com",
  },
  fr: {
    address: "3 rue Francis Picabia, 74020 Paris",
    phone: "+33 1 23 45 67 89",
    email: "bigfactoryrecords@gmail.com",
  },
};

export default function ContactPage() {
  const [country, setCountry] = useState<Country>('be');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    setLoading(false);
    if (res.ok) {
      setSuccess(true);
      form.reset();
    }
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Nous contacter
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Parlons de votre<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              projet
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            Besoin d'informations ? On est là pour répondre à vos questions
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          
          {/* Country Selector */}
          <div className="flex justify-center gap-4 mb-16">
            <button
              onClick={() => setCountry('be')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                country === 'be'
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
              }`}
            >
              🇧🇪 Belgique
            </button>
            <button
              onClick={() => setCountry('fr')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                country === 'fr'
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
              }`}
            >
              🇫🇷 France
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* LEFT - Contact Info */}
            <div className="flex flex-col">
              
              {/* Contact Details */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-8 backdrop-blur-sm mb-8">
                <h2 className="text-2xl font-bold mb-8">Nos coordonnées</h2>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <span className="text-2xl mt-1">📍</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider font-medium mb-1">Adresse</p>
                      <p className="text-white/80">{CONTACTS[country].address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                    <span className="text-2xl mt-1">📞</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider font-medium mb-1">Téléphone</p>
                      <a href={`tel:${CONTACTS[country].phone}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        {CONTACTS[country].phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                    <span className="text-2xl mt-1">✉️</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider font-medium mb-1">Email</p>
                      <a href={`mailto:${CONTACTS[country].email}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        {CONTACTS[country].email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="rounded-lg overflow-hidden border border-white/10 h-96">
                <iframe
                  key={country}
                  src={MAPS[country]}
                  className="w-full h-full"
                  loading="lazy"
                  allowFullScreen=""
                  aria-hidden="false"
                />
              </div>
            </div>

            {/* RIGHT - Contact Form */}
            <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-10 backdrop-blur-sm">
              <h2 className="text-3xl font-bold mb-8 text-white">
                Envoyez-nous un message
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div>
                  <label className="text-white/40 text-xs font-bold uppercase tracking-wider block mb-2">Votre nom</label>
                  <input 
                    name="name" 
                    required 
                    placeholder="Jean Dupont"
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/30"
                  />
                </div>

                <div>
                  <label className="text-white/40 text-xs font-bold uppercase tracking-wider block mb-2">Email</label>
                  <input 
                    name="email" 
                    type="email" 
                    required 
                    placeholder="jean@example.com"
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/30"
                  />
                </div>

                <div>
                  <label className="text-white/40 text-xs font-bold uppercase tracking-wider block mb-2">Message</label>
                  <textarea
                    name="message"
                    required
                    rows={6}
                    placeholder="Décrivez-nous votre projet..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/30 resize-none"
                  />
                </div>

                <button 
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:hover:scale-100"
                >
                  {loading ? '⏳ Envoi en cours...' : '✉️ Envoyer le message'}
                </button>

                {success && (
                  <div className="bg-green-600/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-center font-medium">
                    ✅ Message envoyé avec succès !
                  </div>
                )}
              </form>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}