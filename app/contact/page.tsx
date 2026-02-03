"use client";

import { useState } from "react";

type Country = "be" | "fr";

type Phone = {
  name: string;
  display: string;
  raw: string;
};

const MAPS: Record<Country, string> = {
  be: "https://www.google.com/maps?q=Boulevard+de+l'Empereur+10,+1000+Bruxelles&output=embed",
  fr: "https://www.google.com/maps?q=3+rue+Francis+Picabia,+74020+Paris&output=embed",
};

const CONTACTS: Record<
  Country,
  { address: string; phones: Phone[]; email: string }
> = {
  be: {
    address: "Boulevard de l'Empereur 10, 1000 Bruxelles",
    phones: [
      {
        name: "Lass",
        display: "+32 465 18 68 66",
        raw: "+32465186866",
      },
      {
        name: "Kaizer",
        display: "+32 467 60 92 77",
        raw: "+32467609277",
      },
    ],
    email: "bigfactory.corp@gmail.com",
  },
  fr: {
    address: "3 rue Francis Picabia, 74020 Paris",
    phones: [
      {
        name: "Contact",
        display: "+33 6 83 00 03 36",
        raw: "+33683000336",
      },
    ],
    email: "bigfactoryrecords@gmail.com",
  },
};

export default function ContactPage() {
  const [country, setCountry] = useState<Country>("be");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
      {/* HERO */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block mb-6 text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
            Nous contacter
          </span>

          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            Parlons de votre
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              projet
            </span>
          </h1>

          <p className="text-xl text-white/60 mb-8">
            Besoin d'informations ? On est là pour vous
          </p>

          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto" />
        </div>
      </section>

      {/* CONTENT */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* COUNTRY SWITCH */}
          <div className="flex justify-center gap-4 mb-16">
            {(["be", "fr"] as Country[]).map((c) => (
              <button
                key={c}
                onClick={() => setCountry(c)}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  country === c
                    ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/30"
                    : "bg-white/5 border border-white/10 text-white/70 hover:text-white"
                }`}
              >
                {c === "be" ? "🇧🇪 Belgique" : "🇫🇷 France"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* LEFT */}
            <div className="flex flex-col">
              <div className="bg-white/5 border border-white/10 rounded-lg p-8 mb-8 backdrop-blur-sm">
                <h2 className="text-2xl font-bold mb-8">Nos coordonnées</h2>

                <div className="space-y-6">
                  {/* ADDRESS */}
                  <div className="flex items-start gap-4">
                    <span className="text-2xl mt-1">📍</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider mb-1">
                        Adresse
                      </p>
                      <p className="text-white/80">
                        {CONTACTS[country].address}
                      </p>
                    </div>
                  </div>

                  {/* PHONE */}
                  <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                    <span className="text-2xl mt-1">📞</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider mb-2">
                        Téléphone
                      </p>

                      <div className="flex flex-col gap-1">
                        {CONTACTS[country].phones.map((phone) => (
                          <a
                            key={phone.raw}
                            href={`tel:${phone.raw}`}
                            className="text-cyan-400 hover:text-cyan-300 transition-colors"
                          >
                            {phone.name} : {phone.display}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* EMAIL */}
                  <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                    <span className="text-2xl mt-1">✉️</span>
                    <div>
                      <p className="text-white/40 text-sm uppercase tracking-wider mb-1">
                        Email
                      </p>
                      <a
                        href={`mailto:${CONTACTS[country].email}`}
                        className="text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        {CONTACTS[country].email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* MAP */}
              <div className="rounded-lg overflow-hidden border border-white/10 h-96">
                <iframe
                  key={country}
                  src={MAPS[country]}
                  className="w-full h-full"
                  loading="lazy"
                />
              </div>
            </div>

            {/* RIGHT FORM */}
            <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-10 backdrop-blur-sm">
              <h2 className="text-3xl font-bold mb-8">
                Envoyez-nous un message
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <input
                  name="name"
                  required
                  placeholder="Votre nom"
                  className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-lg"
                />

                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email"
                  className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-lg"
                />

                <textarea
                  name="message"
                  rows={6}
                  required
                  placeholder="Votre message..."
                  className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-lg resize-none"
                />

                <button
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 py-3 rounded-lg font-semibold hover:scale-105 transition"
                >
                  {loading ? "⏳ Envoi..." : "✉️ Envoyer"}
                </button>

                {success && (
                  <div className="text-green-400 text-center">
                    ✅ Message envoyé avec succès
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
