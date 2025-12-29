'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useCartStore } from '@/lib/store/cart';
import ProductReviews from '@/app/components/ProductReviews';

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  entity: 'corp' | 'records';
  price: number;
  stock_quantity: number;
  is_custom: boolean;
  images: string[];
  is_active: boolean;
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [params.slug]);

  const fetchProduct = async () => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', params.slug)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      router.push('/shop');
      return;
    }

    setProduct(data);
    setLoading(false);
  };

  const handleAddToCart = () => {
    if (!product) return;

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.images[0],
        entity: product.entity,
        is_custom: product.is_custom,
      });
    }

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <div className="text-white">Chargement...</div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">

        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-sm text-white/60">
          <Link href="/shop" className="hover:text-cyan-400">Shop</Link>
          <span>/</span>
          <span className="text-white">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Galerie */}
          <div>
            <div className="relative aspect-square bg-white/5 rounded-lg overflow-hidden mb-4">
              <Image
                src={product.images[selectedImage] || '/placeholder.jpg'}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === idx
                        ? 'border-cyan-500'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos produit */}
          <div>
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-5xl font-bold text-cyan-400">
                {product.price.toFixed(2)}€
              </span>
            </div>

            <div className="border-t border-white/10 pt-6 mb-6">
              <p className="text-white/80">{product.description}</p>
            </div>

            {!product.is_custom && product.stock_quantity > 0 && (
              <div className="mb-6">
                <label className="block text-sm text-white/60 mb-2">
                  Quantité
                </label>
                <div className="flex gap-3">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)}>+</button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              className="bg-cyan-600 hover:bg-cyan-700 px-8 py-4 rounded-lg font-bold"
            >
              Ajouter au panier
            </button>
          </div>
        </div>

        {/* ✅ AVIS CLIENTS */}
        <ProductReviews productId={product.id} />

      </div>
    </main>
  );
}
