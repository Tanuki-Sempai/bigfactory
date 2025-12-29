'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export default function ProductReviews({ productId }: { productId: string }) {
  const supabase = createClient();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('reviews')
      .select('id, rating, comment, created_at')
      .eq('product_id', productId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setReviews(data);
    }

    setLoading(false);
  };

  if (loading) {
    return <p className="text-white/60">Chargement des avis...</p>;
  }

  if (reviews.length === 0) {
    return <p className="text-white/60">Aucun avis pour ce produit.</p>;
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold mb-6">
        ⭐ Avis clients ({reviews.length})
      </h2>

      <div className="space-y-4">
        {reviews.map(review => (
          <div
            key={review.id}
            className="bg-white/5 border border-white/10 rounded-lg p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <span
                  key={star}
                  className={
                    star <= review.rating
                      ? 'text-yellow-400'
                      : 'text-white/20'
                  }
                >
                  ★
                </span>
              ))}
            </div>

            {review.comment && (
              <p className="text-white/80">{review.comment}</p>
            )}

            <p className="text-xs text-white/40 mt-2">
              {new Date(review.created_at).toLocaleDateString('fr-FR')}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
