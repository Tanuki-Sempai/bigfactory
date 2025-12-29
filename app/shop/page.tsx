'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useCartStore } from '@/lib/store/cart';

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

type Category = {
  id: string;
  name: string;
  slug: string;
  entity: 'corp' | 'records';
  icon: string;
};

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<'all' | 'corp' | 'records'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const supabase = createClient();

    const { data: productsData } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    const { data: categoriesData } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (productsData) setProducts(productsData);
    if (categoriesData) setCategories(categoriesData);
    setLoading(false);
  };

  const filteredProducts = products.filter((product) => {
    const entityMatch = selectedEntity === 'all' || product.entity === selectedEntity;
    const categoryMatch = selectedCategory === 'all' || product.category === selectedCategory;
    return entityMatch && categoryMatch;
  });

  const filteredCategories = categories.filter((cat) => {
    if (selectedEntity === 'all') return true;
    return cat.entity === selectedEntity;
  });

  const handleQuickAdd = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0],
      entity: product.entity,
      is_custom: product.is_custom,
    });
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative z-10">
        <div className="text-white/60">Chargement du shop...</div>
      </div>
    );
  }

  return (
    <>
      <main className="relative z-10 min-h-screen text-white pt-20">
        
        {/* Hero Header */}
        <section className="container mx-auto px-6 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="inline-block mb-6">
              <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
                E-Shop
              </span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
              Big Factory<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
                Shop
              </span>
            </h1>
            
            <p className="text-xl text-white/60 mb-8">
              Produits custom, accessoires et services professionnels
            </p>
            
            <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
          </div>
        </section>

        {/* Filtres Section */}
        <section className="container mx-auto px-6 py-8 border-b border-white/10">
          <div className="max-w-6xl mx-auto">
            
            <div className="flex flex-col md:flex-row gap-6 items-end">
              
              {/* Entité Dropdown */}
              <div className="flex-1">
                <label className="text-white/40 text-xs font-bold uppercase tracking-wider block mb-2">Entité</label>
                <select
                  value={selectedEntity}
                  onChange={(e) => {
                    setSelectedEntity(e.target.value as 'all' | 'corp' | 'records');
                    setSelectedCategory('all');
                  }}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous les produits</option>
                  <option value="corp">Big Factory Corp</option>
                  <option value="records">Big Factory Records</option>
                </select>
              </div>

              {/* Catégories Dropdown */}
              {filteredCategories.length > 0 && (
                <div className="flex-1">
                  <label className="text-white/40 text-xs font-bold uppercase tracking-wider block mb-2">Catégories</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    <option value="all">Toutes les catégories</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            </div>

          </div>
        </section>

        {/* Produits Grid */}
        <section className="container mx-auto px-6 py-16">
          <div className="max-w-6xl mx-auto">
            
            {/* Compteur */}
            <div className="mb-12">
              <p className="text-white/60 text-sm">
                {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
              </p>
            </div>

            {/* Grille */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-white/40 text-lg">Aucun produit trouvé pour cette sélection</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/shop/${product.slug}`}
                    className="group"
                  >
                    <article className="h-full flex flex-col bg-white/5 border border-white/10 hover:border-white/30 rounded-lg overflow-hidden transition-all duration-300 hover:bg-white/[0.08]">
                      
                      {/* Image Container */}
                      <div className="relative aspect-square bg-white/5 overflow-hidden">
                        <Image
                          src={product.images[0] || '/placeholder.jpg'}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        
                        {/* Badges */}
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          {product.is_custom && (
                            <span className="bg-cyan-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
                              ✨ Custom
                            </span>
                          )}
                          {product.entity === 'records' && (
                            <span className="bg-red-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
                              🎵 Records
                            </span>
                          )}
                          {product.stock_quantity < 10 && product.stock_quantity > 0 && (
                            <span className="bg-orange-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
                              ⚡ Stock limité
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="text-lg font-bold mb-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                        
                        <p className="text-white/60 text-sm mb-4 line-clamp-2 flex-1">
                          {product.description}
                        </p>

                        {/* Price & Stock */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl font-bold text-cyan-400">
                              {product.price.toFixed(2)}€
                            </span>
                            {product.stock_quantity === 0 && (
                              <span className="text-red-400 text-xs font-semibold uppercase tracking-wider">
                                Rupture
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* CTA Button */}
                        {!product.is_custom && product.stock_quantity > 0 && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleQuickAdd(product);
                            }}
                            className={`w-full py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
                              addedProductId === product.id
                                ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                                : 'bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white'
                            }`}
                          >
                            {addedProductId === product.id ? '✓ Ajouté au panier' : '🛒 Ajouter au panier'}
                          </button>
                        )}
                        {product.is_custom && (
                          <div className="w-full py-3 rounded-lg text-center bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 text-sm font-semibold">
                            📋 Demander un devis
                          </div>
                        )}
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}

          </div>
        </section>

      </main>
    </>
  );
}