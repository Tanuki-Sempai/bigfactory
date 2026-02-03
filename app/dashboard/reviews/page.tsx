'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type Order = {
  id: string;
  status: string;
  total_amount: string;
  created_at: string;
};

type OrderItem = {
  id: string;
  order_id: string;
  product_id: number;
  product_name: string;
  quantity: number;
  price: string;
};

type Review = {
  id: string;
  product_id: string;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
};

type ProductReview = OrderItem & {
  review?: Review;
  hasReview: boolean;
};

export default function DashboardReviewsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<Map<string, ProductReview[]>>(new Map());
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState<{[key: string]: { rating: number; comment: string }}>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push('/login');
        return;
      }

      setUser(authUser);
      await fetchOrdersAndReviews(authUser.id);
    } catch (err) {
      console.error('Erreur auth:', err);
      setError('Erreur lors de la vérification');
    }
  };

  const fetchOrdersAndReviews = async (userId: string) => {
    setLoading(true);
    try {
      // Récupérer les commandes livrées
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('id, status, total_amount, created_at')
        .eq('user_id', userId)
        .eq('status', 'delivered')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      setOrders(ordersData || []);

      // Récupérer les articles des commandes
      if (ordersData && ordersData.length > 0) {
        const orderIds = ordersData.map(o => o.id);
        const { data: itemsData, error: itemsError } = await supabase
          .from('order_items')
          .select('id, order_id, product_id, product_name, quantity, price:products(price)')
          .in('order_id', orderIds);

        if (itemsError) throw itemsError;

        // Récupérer les avis de l'utilisateur
        const { data: reviewsData, error: reviewsError } = await supabase
          .from('reviews')
          .select('*')
          .eq('user_id', userId);

        if (reviewsError) throw reviewsError;

        setReviews(reviewsData || []);

        // Grouper les items par order_id et enrichir
        const itemsByOrder = new Map<string, ProductReview[]>();
        (itemsData || []).forEach((item: any) => {
          const review = reviewsData?.find(r => r.product_id === String(item.product_id));
          const enrichedItem = {
            ...item,
            review,
            hasReview: !!review,
          };

          if (!itemsByOrder.has(item.order_id)) {
            itemsByOrder.set(item.order_id, []);
          }
          itemsByOrder.get(item.order_id)!.push(enrichedItem);

          // Pré-remplir le formulaire
          setReviewForm(prev => ({
            ...prev,
            [item.id]: {
              rating: review?.rating || 5,
              comment: review?.comment || '',
            }
          }));
        });

        setOrderItems(itemsByOrder);
      } else {
        setOrderItems(new Map());
      }
    } catch (err) {
      console.error('Erreur fetch:', err);
      setError('Erreur lors du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (item: ProductReview, e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(item.id);
    try {
      const formData = reviewForm[item.id];

      // Vérifier si un avis existe déjà
      const { data: existingReview } = await supabase
        .from('reviews')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', String(item.product_id))
        .single();

      if (existingReview) {
        // Mettre à jour l'avis existant
        const { error: updateError } = await supabase
          .from('reviews')
          .update({
            rating: formData.rating,
            comment: formData.comment,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingReview.id);

        if (updateError) throw updateError;
      } else {
        // Créer un nouvel avis
        const { error: insertError } = await supabase
          .from('reviews')
          .insert([{
            user_id: user.id,
            product_id: String(item.product_id),
            product_name: item.product_name,
            rating: formData.rating,
            comment: formData.comment,
            status: 'pending',
          }]);

        if (insertError) throw insertError;
      }

      // Rafraîchir et fermer
      setExpandedProduct(null);
      await fetchOrdersAndReviews(user.id);
    } catch (err) {
      console.error('Erreur submit review:', err);
      setError('Erreur lors de l\'envoi de l\'avis');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Chargement...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Mes avis
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Evaluez vos<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              produits
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {orders.length} commande{orders.length > 1 ? 's' : ''} livrée{orders.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {error && (
            <div className="mb-6 bg-red-600/20 border border-red-500/30 text-red-400 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          {orders.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 text-lg">📦 Aucune commande livrée</p>
              <p className="text-white/40 text-sm mt-2">Vos commandes livrées apparaîtront ici</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => {
                const items = orderItems.get(order.id) || [];
                return (
                  <div key={order.id} className="border border-white/10 rounded-lg overflow-hidden">
                    
                    {/* Order Header */}
                    <div className="bg-white/5 hover:bg-white/10 transition-colors p-6 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-white/60 mb-1">Commande du {new Date(order.created_at).toLocaleDateString('fr-FR')}</p>
                          <p className="text-lg font-semibold text-white">
                            {items.length} produit{items.length > 1 ? 's' : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-white/60 text-sm">Total</p>
                          <p className="text-2xl font-bold text-cyan-400">{order.total_amount}€</p>
                        </div>
                      </div>
                    </div>

                    {/* Items List - Accordion */}
                    <div className="divide-y divide-white/10">
                      {items.map((item, idx) => (
                        <div key={item.id}>
                          {/* Item Header */}
                          <button
                            onClick={() => setExpandedProduct(expandedProduct === item.id ? null : item.id)}
                            className="w-full bg-black hover:bg-white/[0.02] transition-colors p-6 text-left flex items-center justify-between group"
                          >
                            <div className="flex-1">
                              <h3 className="text-base font-semibold text-white group-hover:text-cyan-400 transition-colors">
                                {item.product_name}
                              </h3>
                              <p className="text-sm text-white/60 mt-1">Quantité: {item.quantity}</p>
                            </div>

                            <div className="flex items-center gap-4 ml-4">
                              {item.hasReview && item.review ? (
                                <div className="flex flex-col items-end gap-1">
                                  <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                      <span key={i} className={i < item.review!.rating ? 'text-yellow-400 text-sm' : 'text-white/20 text-sm'}>
                                        ⭐
                                      </span>
                                    ))}
                                  </div>
                                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                                    item.review.status === 'approved'
                                      ? 'bg-green-600/20 border-green-500/30 text-green-400'
                                      : item.review.status === 'rejected'
                                      ? 'bg-red-600/20 border-red-500/30 text-red-400'
                                      : 'bg-orange-600/20 border-orange-500/30 text-orange-400'
                                  }`}>
                                    {item.review.status === 'approved' ? '✓' : item.review.status === 'rejected' ? '✗' : '⏳'}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-sm text-white/60">💬 Laisser un avis</span>
                              )}

                              <span className={`text-white/60 transition-transform ${expandedProduct === item.id ? 'rotate-180' : ''}`}>
                                ▼
                              </span>
                            </div>
                          </button>

                          {/* Item Review Form - Expandable */}
                          {expandedProduct === item.id && (
                            <div className="bg-white/[0.02] border-t border-white/10 p-6 space-y-6">
                              
                              {/* Rating */}
                              <div>
                                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-4">
                                  Votre note
                                </label>
                                <div className="flex gap-2">
                                  {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setReviewForm(prev => ({
                                        ...prev,
                                        [item.id]: { ...prev[item.id], rating: star }
                                      }))}
                                      className="text-3xl transition-transform hover:scale-110"
                                    >
                                      <span className={star <= (reviewForm[item.id]?.rating || 5) ? 'text-yellow-400' : 'text-white/20'}>
                                        ⭐
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Comment */}
                              <div>
                                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                                  Votre commentaire (optionnel)
                                </label>
                                <textarea
                                  value={reviewForm[item.id]?.comment || ''}
                                  onChange={(e) => setReviewForm(prev => ({
                                    ...prev,
                                    [item.id]: { ...prev[item.id], comment: e.target.value }
                                  }))}
                                  placeholder="Partagez votre expérience..."
                                  rows={4}
                                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none text-sm"
                                />
                              </div>

                              {/* Actions */}
                              <div className="flex gap-3 pt-4 border-t border-white/10">
                                <button 
                                  type="button"
                                  onClick={() => setExpandedProduct(null)} 
                                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-lg font-semibold transition-colors text-sm"
                                >
                                  Fermer
                                </button>
                                <button 
                                  type="button"
                                  onClick={(e) => handleSubmitReview(item, e as any)} 
                                  disabled={submitting === item.id}
                                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 text-sm"
                                >
                                  {submitting === item.id ? '⏳ Envoi…' : '✓ Publier mon avis'}
                                </button>
                              </div>

                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}