'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCartStore } from '@/lib/store/cart';
import Link from 'next/link';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCartStore();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const session_id = searchParams.get('session_id');
    if (session_id) {
      setSessionId(session_id);
      // Vider le panier après un paiement réussi
      clearCart();
    } else {
      // Rediriger si pas de session_id
      router.push('/');
    }
  }, [searchParams, clearCart, router]);

  if (!sessionId) {
    return (
      <div className="flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto text-center">
          
          {/* Icône succès */}
          <div className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-green-600/20 border-4 border-green-500 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          {/* Titre */}
          <h1 className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-500">
            Paiement réussi !
          </h1>

          <p className="text-xl text-white/80 mb-8">
            Merci pour votre commande. Vous allez recevoir un email de confirmation sous peu.
          </p>

          {/* Info session */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-8">
            <p className="text-sm text-white/60 mb-2">Numéro de session</p>
            <p className="text-white/80 font-mono text-sm break-all">{sessionId}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/orders"
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
            >
              📦 Voir mes commandes
            </Link>
            <Link
              href="/"
              className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              🏠 Retour à l'accueil
            </Link>
          </div>

          {/* Info livraison */}
          <div className="mt-12 bg-cyan-600/10 border border-cyan-500/30 rounded-lg p-6">
            <h2 className="text-lg font-bold mb-3 text-cyan-400">📬 Prochaines étapes</h2>
            <ul className="text-left text-white/80 space-y-2 text-sm">
              <li>✉️ Vous recevrez un email de confirmation</li>
              <li>📦 Votre commande sera préparée sous 24-48h</li>
              <li>🚚 Vous recevrez un numéro de suivi par email</li>
              <li>🎉 Livraison estimée sous 3-5 jours ouvrés</li>
            </ul>
          </div>

        </div>
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
      </main>
    }>
      <SuccessContent />
    </Suspense>
  );
}