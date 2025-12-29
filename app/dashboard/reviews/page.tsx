'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type Review = {
  id: string;
  product_id: string;
  product_name: string;
  rating: number;
  comment: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
};

type Product = {
  id: string;
  name: string;
};

export default function ReviewsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    rating: 5,
    comment: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setReviews(reviewsData || []);

      setProducts([
        { id: 'prod_1', name: 'Produit 1' },
        { id: 'prod_2', name: 'Produit 2' },
        { id: 'prod_3', name: 'Produit 3' },
      ]);

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.productId) return;

    setSaving(true);
    const selectedProduct = products.find(p => p.id === formData.productId);

    const { error } = await supabase.from('reviews').insert({
      user_id: user.id,
      product_id: formData.productId,
      product_name: selectedProduct?.name,
      rating: formData.rating,
      comment: formData.comment,
      status: 'pending'
    });

    if (!error) {
      setFormData({ productId: '', rating: 5, comment: '' });
      setShowForm(false);
      
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id);
      setReviews(data || []);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement de vos avis...</div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Avis clients
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Mes<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              avis
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {reviews.length} avis publié{reviews.length > 1 ? 's' : ''}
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

          {/* Add Button */}
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 mb-12"
            >
              + Ajouter un avis
            </button>
          )}

          {/* Add Review Form */}
          {showForm && (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 mb-12">
              <h2 className="text-2xl font-bold mb-8">⭐ Donner un avis</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Produit *</label>
                  <select
                    value={formData.productId}
                    onChange={(e) => setFormData({...formData, productId: e.target.value})}
                    required
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    <option value="">Sélectionner un produit</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-4">Note *</label>
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map(i => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setFormData({...formData, rating: i})}
                        className={`text-5xl transition-all duration-200 transform hover:scale-110 ${
                          i <= formData.rating 
                            ? 'text-yellow-400' 
                            : 'text-white/20 hover:text-white/40'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-white/50 mt-3">{formData.rating} sur 5</p>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Votre avis *</label>
                  <textarea
                    value={formData.comment}
                    onChange={(e) => setFormData({...formData, comment: e.target.value})}
                    placeholder="Partagez votre expérience avec ce produit..."
                    rows={6}
                    required
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/20 resize-none"
                  />
                  <p className="text-xs text-white/40 mt-2">L'avis sera modéré avant d'être publié</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50"
                  >
                    {saving ? '⏳ Envoi...' : '✓ Envoyer l\'avis'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length === 0 && !showForm && (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 text-lg mb-6">Vous n'avez pas encore d'avis</p>
              <p className="text-white/40 mb-8">Partagez votre expérience avec nos produits</p>
            </div>
          )}

          {reviews.length > 0 && (
            <div className="space-y-6">
              {reviews.map(review => (
                <div key={review.id} className="bg-white/5 border border-white/10 hover:border-white/30 rounded-lg p-8 transition-all duration-300 hover:bg-white/[0.08]">
                  
                  {/* Review Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold mb-2">{review.product_name}</h3>
                      
                      {/* Rating Stars */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span 
                              key={i} 
                              className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-white/20'}`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="text-white/60 text-sm font-medium">{review.rating}/5</span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span className={`text-xs font-bold px-4 py-2 rounded-full border whitespace-nowrap ${
                      review.status === 'approved' 
                        ? 'bg-green-600/20 border-green-500/30 text-green-400' 
                        : review.status === 'rejected' 
                        ? 'bg-red-600/20 border-red-500/30 text-red-400' 
                        : 'bg-yellow-600/20 border-yellow-500/30 text-yellow-400'
                    }`}>
                      {review.status === 'approved' ? '✓ Approuvé' : review.status === 'rejected' ? '✗ Rejeté' : '⏳ En attente'}
                    </span>
                  </div>

                  {/* Review Comment */}
                  <p className="text-white/70 leading-relaxed mb-4 bg-white/5 p-4 rounded-lg border border-white/10">
                    {review.comment}
                  </p>

                  {/* Review Date */}
                  <p className="text-xs text-white/40">
                    {new Date(review.created_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}