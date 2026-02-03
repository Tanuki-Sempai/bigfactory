'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';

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
  created_at: string;
};

export default function AdminProductsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEntity, setFilterEntity] = useState<'all' | 'corp' | 'records'>('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
    }
  }, [isAdmin, adminLoading, router]);

  useEffect(() => {
    if (isAdmin) {
      fetchProducts();
    }
  }, [isAdmin]);

  useEffect(() => {
    applyFilters();
  }, [products, searchTerm, filterEntity, filterCategory, filterStatus]);

  const fetchProducts = async () => {
    setLoading(true);
    const supabase = createClient();
    
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
    } else {
      setProducts(data || []);
    }
    
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterEntity !== 'all') {
      filtered = filtered.filter(p => p.entity === filterEntity);
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(p => p.category === filterCategory);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(p =>
        filterStatus === 'active' ? p.is_active : !p.is_active
      );
    }

    setFilteredProducts(filtered);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Supprimer "${name}" ?`)) return;

    const supabase = createClient();
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      alert('Erreur lors de la suppression');
      console.error(error);
    } else {
      fetchProducts();
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('products')
      .update({ is_active: !currentStatus })
      .eq('id', id);

    if (error) {
      alert('Erreur lors de la modification');
      console.error(error);
    } else {
      fetchProducts();
    }
  };

  const categories = [...new Set(products.map(p => p.category))];

  if (adminLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement...</div>
      </div>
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
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              produits
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link & Add Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
            <Link
              href="/admin"
              className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
            >
              <span className="group-hover:-translate-x-1 transition-transform">←</span>
              <span className="ml-2">Retour au dashboard</span>
            </Link>
            <Link
              href="/admin/products/new"
              className="w-full sm:w-auto text-center bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105"
            >
              + Ajouter un produit
            </Link>
          </div>

          {/* Filters Section */}
          <div className="mb-12 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Recherche</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Nom ou description..."
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Entité</label>
                <select
                  value={filterEntity}
                  onChange={(e) => setFilterEntity(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Toutes</option>
                  <option value="corp">Corp</option>
                  <option value="records">Records</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Catégorie</label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Toutes</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Statut</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous</option>
                  <option value="active">Actifs</option>
                  <option value="inactive">Inactifs</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products */}
          {loading ? (
            <div className="text-center py-24 text-white/60">Chargement des produits...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 text-lg mb-6">Aucun produit trouvé</p>
              <Link
                href="/admin/products/new"
                className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-8 py-3 rounded-lg font-semibold transition-all"
              >
                Créer le premier produit
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Produit</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Entité</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Catégorie</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Prix</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Stock</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-14 h-14 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                              {product.images[0] && (
                                <Image
                                  src={product.images[0]}
                                  alt={product.name}
                                  fill
                                  className="object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">{product.name}</p>
                              <p className="text-xs text-white/40 truncate">{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold ${
                            product.entity === 'corp'
                              ? 'bg-cyan-600/20 border border-cyan-500/30 text-cyan-400'
                              : 'bg-red-600/20 border border-red-500/30 text-red-400'
                          }`}>
                            {product.entity === 'corp' ? 'Corp' : 'Records'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">{product.category}</td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-cyan-400">{product.price.toFixed(2)}€</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-semibold text-sm ${
                            product.stock_quantity === 0
                              ? 'text-red-400'
                              : product.stock_quantity < 10
                              ? 'text-orange-400'
                              : 'text-green-400'
                          }`}>
                            {product.is_custom ? '∞' : product.stock_quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleActive(product.id, product.is_active)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              product.is_active
                                ? 'bg-green-600/20 border-green-500/30 text-green-400 hover:border-green-500/50'
                                : 'bg-white/10 border-white/20 text-white/60 hover:border-white/30'
                            }`}
                          >
                            {product.is_active ? '✓ Actif' : 'Inactif'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-3">
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                            >
                              ✏️ Modifier
                            </Link>
                            <button
                              onClick={() => handleDelete(product.id, product.name)}
                              className="text-red-400 hover:text-red-300 transition-colors text-sm font-semibold"
                            >
                              🗑️ Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden space-y-4">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="bg-white/5 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors">
                    {/* Header with Image */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className="relative w-20 h-20 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                        {product.images[0] && (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white mb-1">{product.name}</h3>
                        <p className="text-xs text-white/40 mb-2">{product.slug}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
                            product.entity === 'corp'
                              ? 'bg-cyan-600/20 border border-cyan-500/30 text-cyan-400'
                              : 'bg-red-600/20 border border-red-500/30 text-red-400'
                          }`}>
                            {product.entity === 'corp' ? 'Corp' : 'Records'}
                          </span>
                          <span className="inline-block px-2 py-1 rounded-full text-xs bg-white/10 text-white/80">
                            {product.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4 pb-4 border-b border-white/10">
                      <div>
                        <p className="text-xs text-white/50 mb-1">Prix</p>
                        <p className="font-bold text-cyan-400">{product.price.toFixed(2)}€</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/50 mb-1">Stock</p>
                        <p className={`font-semibold ${
                          product.stock_quantity === 0
                            ? 'text-red-400'
                            : product.stock_quantity < 10
                            ? 'text-orange-400'
                            : 'text-green-400'
                        }`}>
                          {product.is_custom ? '∞' : product.stock_quantity}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/50 mb-1">Statut</p>
                        <button
                          onClick={() => toggleActive(product.id, product.is_active)}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                            product.is_active
                              ? 'bg-green-600/20 border-green-500/30 text-green-400'
                              : 'bg-white/10 border-white/20 text-white/60'
                          }`}
                        >
                          {product.is_active ? '✓' : '✗'}
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white text-center py-2 rounded-lg font-medium transition-colors text-sm"
                      >
                        ✏️ Modifier
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition-colors text-sm"
                      >
                        🗑️ Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>
      </section>

    </main>
  );
}