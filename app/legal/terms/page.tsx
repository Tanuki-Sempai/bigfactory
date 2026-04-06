import Link from 'next/link';

export default function TermsPage() {
    return (
      <main className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-6 py-12 max-w-3xl">
          <Link href="/" className="text-cyan-400 hover:text-cyan-300 mb-8 inline-block">
            ← Retour à l'accueil
          </Link>
  
          <h1 className="text-4xl font-bold mb-8">Conditions d'utilisation</h1>
  
          <div className="prose prose-invert max-w-none space-y-6 text-white/80">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Acceptation des conditions</h2>
              <p>En utilisant Big Factory, vous acceptez ces conditions d'utilisation. Si vous n'acceptez pas, n'utilisez pas le service.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Compte utilisateur</h2>
              <p>Vous êtes responsable de la confidentialité de vos identifiants. Toute activité sur votre compte vous engage.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. Commandes et paiements</h2>
              <p>Toutes les commandes sont soumises à confirmation. Les prix sont en euros TTC. Nous nous réservons le droit de refuser une commande.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. Retours et remboursements</h2>
              <p>Les articles peuvent être retournés dans les 14 jours suivant la livraison dans leur état original. Les frais de retour peuvent s'appliquer.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Propriété intellectuelle</h2>
              <p>Tout contenu sur Big Factory est protégé par les droits d'auteur. Toute reproduction non autorisée est interdite.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Limitation de responsabilité</h2>
              <p>Big Factory ne peut être tenu responsable des dommages indirects ou consécutifs résultant de l'utilisation du service.</p>
            </section>
  
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. Contact</h2>
              <p>Pour toute question : legal@bigfactory.com</p>
            </section>
          </div>
        </div>
      </main>
    );
}