'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCartStore();
  const totalPrice = getTotalPrice();

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-6 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white/5 border border-white/10 rounded-lg p-12">
              <svg
                className="w-24 h-24 mx-auto mb-6 text-white/20"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <h1 className="text-3xl font-bold mb-4">Votre panier est vide</h1>
              <p className="text-white/60 mb-8">
                Découvrez nos produits et services pour commencer vos achats
              </p>
              <Link
                href="/shop"
                className="inline-block bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
              >
                Découvrir le shop
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8">Mon panier</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Liste des produits */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white/5 border border-white/10 rounded-lg p-6 flex flex-col sm:flex-row gap-4"
              >
                {/* Image */}
                <Link href={`/shop/${item.slug}`} className="flex-shrink-0">
                  <div className="relative w-full sm:w-24 h-32 sm:h-24 bg-white/5 rounded-lg overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="font-bold hover:text-cyan-400 transition-colors line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        {item.is_custom && (
                          <span className="bg-cyan-600/20 text-cyan-400 text-xs px-2 py-1 rounded">
                            Custom
                          </span>
                        )}
                        <span className="text-white/40 text-sm">
                          {item.entity === 'corp' ? 'Corp' : 'Records'}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                      aria-label="Supprimer"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Quantité */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="bg-white/10 hover:bg-white/20 w-8 h-8 rounded transition-colors flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="bg-white/10 hover:bg-white/20 w-8 h-8 rounded transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>

                    {/* Prix */}
                    <div className="text-right">
                      <div className="text-xl font-bold text-cyan-400">
                        {(item.price * item.quantity).toFixed(2)}€
                      </div>
                      {item.quantity > 1 && (
                        <div className="text-sm text-white/40">
                          {item.price.toFixed(2)}€ / unité
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Vider le panier */}
            <button
              onClick={() => {
                if (confirm('Êtes-vous sûr de vouloir vider le panier ?')) {
                  clearCart();
                }
              }}
              className="text-red-400 hover:text-red-300 text-sm transition-colors"
            >
              Vider le panier
            </button>
          </div>

          {/* Résumé */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 border border-white/10 rounded-lg p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-6">Résumé</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-white/60">
                  <span>Sous-total</span>
                  <span>{totalPrice.toFixed(2)}€</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Livraison</span>
                  <span>Calculée à l'étape suivante</span>
                </div>
                <div className="border-t border-white/10 pt-3 flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-cyan-400">{totalPrice.toFixed(2)}€</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="block w-full bg-cyan-600 hover:bg-cyan-700 text-white text-center px-6 py-4 rounded-lg font-bold transition-colors mb-3"
              >
                Passer la commande
              </Link>

              <Link
                href="/shop"
                className="block text-center text-white/60 hover:text-white transition-colors text-sm"
              >
                ← Continuer mes achats
              </Link>

              {/* Info */}
              <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-sm text-white/40">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Paiement sécurisé</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Livraison rapide</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Retour sous 14 jours</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}