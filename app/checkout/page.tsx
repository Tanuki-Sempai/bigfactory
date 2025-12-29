'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store/cart';
import { getStripe } from '@/lib/stripe/client';
import { createClient } from '@/lib/supabase/client';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice } = useCartStore();
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const totalPrice = getTotalPrice();

  useEffect(() => {
    // Récupérer l'email et l'ID de l'utilisateur connecté
    const fetchUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setEmail(user.email || '');
        setUserId(user.id);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    // Rediriger si panier vide
    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items, router]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Créer la session Stripe
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items,
          email,
          userId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors du paiement');
      }

      // Rediriger vers Stripe Checkout (nouvelle méthode)
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto">
          
          <h1 className="text-4xl font-bold mb-8">Finaliser la commande</h1>

          {/* Résumé de la commande */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Résumé</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-white/80">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-medium">
                    {(item.price * item.quantity).toFixed(2)}€
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="text-cyan-400">{totalPrice.toFixed(2)}€</span>
            </div>
          </div>

          {/* Formulaire */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <form onSubmit={handleCheckout} className="space-y-6">
              
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-2">
                  Email pour la confirmation
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400 transition-colors"
                  placeholder="votre@email.com"
                />
              </div>

              {/* Note sur l'adresse */}
              <div className="bg-cyan-600/10 border border-cyan-500/30 rounded-lg p-4">
                <p className="text-sm text-cyan-200">
                  📍 Vous serez redirigé vers Stripe pour saisir votre adresse de livraison et vos informations de paiement de manière sécurisée.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Bouton */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-600/50 text-white font-bold py-4 rounded-lg transition-colors"
              >
                {loading ? 'Redirection vers Stripe...' : 'Procéder au paiement'}
              </button>

              {/* Info sécurité */}
              <div className="text-center text-sm text-white/40">
                <p>🔒 Paiement 100% sécurisé par Stripe</p>
              </div>
            </form>
          </div>

        </div>
      </div>
    </main>
  );
}