import Link from 'next/link';

export default function MentionsPage() {
    return (
      <main className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-6 py-12 max-w-3xl">
          <Link href="/" className="text-cyan-400 hover:text-cyan-300 mb-8 inline-block">
            ← Retour à l'accueil
          </Link>
  
          <h1 className="text-4xl font-bold mb-8">Mentions légales</h1>
  
          <div className="prose prose-invert max-w-none space-y-6 text-white/80">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Informations de l'éditeur</h2>
              <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-2">
                <p><strong>Nom :</strong> Big Factory</p>
                <p><strong>Type :</strong> Association</p>
                <p><strong>Adresse :</strong>RDC 3 RUE FRANCIS PICABIA 75020 PARIS</p>
                <p><strong>Email :</strong> bigfactory.corp@gmail.com</p>
                <p><strong>SIRET :</strong>93829835300013</p>
                <p><strong>Responsable publication :</strong>Tanuki Sempaï</p>
              </div>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Hébergeur</h2>
              <p>Ce site est hébergé chez [Nom de l'hébergeur] à [Localisation].</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. Propriété intellectuelle</h2>
              <p>Le contenu de ce site (textes, images, design) est la propriété de Big Factory. Toute reproduction non autorisée est interdite.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. Limitation de responsabilité</h2>
              <p>Big Factory ne peut être tenu responsable des erreurs ou omissions sur le site, ni des dommages résultant de son utilisation.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Liens externes</h2>
              <p>Ce site peut contenir des liens vers des sites externes. Big Factory n'est pas responsable du contenu de ces sites.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Cookies</h2>
              <p>Ce site utilise des cookies pour améliorer votre expérience. Vous pouvez les désactiver dans les paramètres de votre navigateur.</p>
            </section>
          </div>
        </div>
      </main>
    );
}