'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type Review = {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
  product_name?: string;
  user_email?: string;
};

export default function AdminReviewsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    checkAdminAndFetch();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reviews, statusFilter, searchTerm]);

  const checkAdminAndFetch = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: adminUser } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (adminUser?.role !== 'admin') {
        router.push('/dashboard');
        return;
      }

      fetchReviews();
    } catch (err) {
      console.error('Erreur vérification admin:', err);
      setError('Erreur lors de la vérification des permissions');
    }
  };

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Récupérer les emails des utilisateurs
      if (data && data.length > 0) {
        const userIds = [...new Set(data.map(r => r.user_id))];
        const { data: usersData } = await supabase
          .from('users')
          .select('id, email')
          .in('id', userIds);

        const userMap = new Map(usersData?.map(u => [u.id, u.email]) || []);

        const enrichedReviews = data.map(review => ({
          ...review,
          user_email: userMap.get(review.user_id) || 'Utilisateur inconnu'
        }));

        setReviews(enrichedReviews);
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error('Erreur fetch reviews:', err);
      setError('Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reviews];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.comment?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredReviews(filtered);
  };

  const updateReviewStatus = async (id: string, status: string) => {
    try {
      const { error: updateError } = await supabase
        .from('reviews')
        .update({ status })
        .eq('id', id);

      if (updateError) throw updateError;

      fetchReviews();
      if (selectedReview?.id === id) {
        setSelectedReview({ ...selectedReview, status });
      }
    } catch (err) {
      console.error('Erreur update:', err);
      setError('Erreur lors de la mise à jour');
    }
  };

  const deleteReview = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('reviews')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setSelectedReview(null);
      fetchReviews();
    } catch (err) {
      console.error('Erreur delete:', err);
      setError('Erreur lors de la suppression');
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
              Administration
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Modération des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              avis clients
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {filteredReviews.length} avis{filteredReviews.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/admin"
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

          {/* Filters Section */}
          <div className="mb-12 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Email, produit, commentaire..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Statut</label>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="approved">Approuvé</option>
                  <option value="rejected">Rejeté</option>
                </select>
              </div>
            </div>
          </div>

          {/* Reviews Table */}
          {filteredReviews.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-16 text-center hover:border-white/20 transition-colors duration-300">
              <p className="text-white/60 text-lg">💬 Aucun avis trouvé</p>
            </div>
          ) : (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-white/20 transition-colors duration-300">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Produit</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Utilisateur</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Note</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredReviews.map(review => (
                    <tr key={review.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold">{review.product_name || 'Produit inconnu'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/80">
                        {review.user_email}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-white/20'}>
                              ⭐
                            </span>
                          ))}
                          <span className="ml-2 text-sm text-white/60">{review.rating}/5</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border ${
                          review.status === 'approved'
                            ? 'bg-green-600/20 border-green-500/30 text-green-400'
                            : review.status === 'rejected'
                            ? 'bg-red-600/20 border-red-500/30 text-red-400'
                            : 'bg-orange-600/20 border-orange-500/30 text-orange-400'
                        }`}>
                          {review.status === 'approved' ? '✓ Approuvé' : review.status === 'rejected' ? '✗ Rejeté' : '⏳ En attente'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/60">
                        {new Date(review.created_at).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedReview(review)}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                        >
                          Voir détails →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Review Details Sidebar */}
      {selectedReview && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedReview(null)}
          />
          <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
            
            <div className="sticky top-20 bg-black border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="text-cyan-400">💬</span>
                Avis client
              </h2>
              <button
                onClick={() => setSelectedReview(null)}
                className="text-white/60 hover:text-white text-2xl transition-colors hover:bg-white/10 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 pb-12">
              
              {/* Rating */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Note</p>
                <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-2xl ${i < selectedReview.rating ? 'text-yellow-400' : 'text-white/20'}`}>
                      ⭐
                    </span>
                  ))}
                  <span className="ml-2 text-xl font-bold text-white">{selectedReview.rating}/5</span>
                </div>
              </div>

              {/* Product & User */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Informations</p>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-xs text-white/50 font-bold">Produit</p>
                    <p className="text-white/80">{selectedReview.product_name || 'Produit inconnu'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 font-bold">Utilisateur</p>
                    <p className="text-white/80">{selectedReview.user_email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 font-bold">Date</p>
                    <p className="text-white/80">
                      {new Date(selectedReview.created_at).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Comment */}
              {selectedReview.comment && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Commentaire</p>
                  <p className="text-sm text-white/80 leading-relaxed">{selectedReview.comment}</p>
                </div>
              )}

              {/* Status */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Statut actuel</p>
                <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                  selectedReview.status === 'approved'
                    ? 'bg-green-600/20 border-green-500/30 text-green-400'
                    : selectedReview.status === 'rejected'
                    ? 'bg-red-600/20 border-red-500/30 text-red-400'
                    : 'bg-orange-600/20 border-orange-500/30 text-orange-400'
                }`}>
                  {selectedReview.status === 'approved' ? '✓ Approuvé' : selectedReview.status === 'rejected' ? '✗ Rejeté' : '⏳ En attente'}
                </span>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {selectedReview.status !== 'approved' && (
                  <button
                    onClick={() => updateReviewStatus(selectedReview.id, 'approved')}
                    className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-green-500/25"
                  >
                    ✓ Approuver cet avis
                  </button>
                )}
                
                {selectedReview.status !== 'rejected' && (
                  <button
                    onClick={() => updateReviewStatus(selectedReview.id, 'rejected')}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/25"
                  >
                    ✗ Rejeter cet avis
                  </button>
                )}

                <button
                  onClick={() => deleteReview(selectedReview.id)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/25"
                >
                  🗑️ Supprimer définitivement
                </button>
              </div>

            </div>
          </div>
        </>
      )}

    </main>
  );
}