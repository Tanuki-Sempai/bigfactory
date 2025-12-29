import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12 max-w-3xl">
        <Link href="/" className="text-cyan-400 hover:text-cyan-300 mb-8 inline-block">
          ← Retour à l'accueil
        </Link>

        <h1 className="text-4xl font-bold mb-8">Politique de confidentialité</h1>

        <div className="prose prose-invert max-w-none space-y-6 text-white/80">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
            <p>Big Factory respecte votre vie privée et s'engage à protéger vos données personnelles. Cette politique de confidentialité explique comment nous collectons, utilisons et protégeons vos informations.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Données collectées</h2>
            <p>Nous collectons les données suivantes :</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Informations de compte (nom, email, mot de passe)</li>
              <li>Adresses de livraison et facturation</li>
              <li>Historique des commandes et paiements</li>
              <li>Données de navigation (cookies, logs)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Utilisation des données</h2>
            <p>Vos données sont utilisées pour :</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Traiter vos commandes</li>
              <li>Améliorer notre service</li>
              <li>Vous envoyer des informations pertinentes</li>
              <li>Se conformer aux obligations légales</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Protection des données</h2>
            <p>Nous utilisons des mesures de sécurité pour protéger vos données, y compris le chiffrement SSL et l'authentification sécurisée.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Vos droits</h2>
            <p>Vous avez le droit d'accéder, corriger ou supprimer vos données. Contactez-nous pour exercer ces droits.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Contact</h2>
            <p>Pour toute question : contact@bigfactory.com</p>
          </section>
        </div>
      </div>
    </main>
  );
}