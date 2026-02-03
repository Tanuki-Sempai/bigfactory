'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

type Collaboration = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  logo: string;
  featured_image: string;
  is_active: boolean;
  is_featured: boolean;
  view_count: number;
  created_at: string;
};

const PERPAGE = 8;

export default function AdminCollaborationsPage() {
  const supabase = createClient();
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await supabase
          .from('collaborations')
          .select('id,name,slug,category,description,logo,featured_image,is_active,is_featured,view_count,created_at')
          .order('created_at', { ascending: false });
        setCollaborations(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = useMemo(() => {
    let result = collaborations;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
    }
    if (categoryFilter !== 'all') {
      result = result.filter(c => c.category === categoryFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(c =>
        statusFilter === 'active' ? c.is_active : !c.is_active
      );
    }
    return result;
  }, [collaborations, search, categoryFilter, statusFilter]);

  const categories = useMemo(() => [...new Set(collaborations.map(c => c.category))], [collaborations]);
  
  const paginated = useMemo(() => {
    const start = (page - 1) * PERPAGE;
    return filtered.slice(start, start + PERPAGE);
  }, [filtered, page]);

  const maxPages = useMemo(() => Math.ceil(filtered.length / PERPAGE), [filtered.length]);
  const selected = selectedId ? collaborations.find(c => c.id === selectedId) : null;

  const toggleStatus = useCallback(async (id: string, current: boolean) => {
    await supabase.from('collaborations').update({ is_active: !current }).eq('id', id);
    setCollaborations(prev => prev.map(c => c.id === id ? { ...c, is_active: !current } : c));
  }, []);

  const toggleFeatured = useCallback(async (id: string, current: boolean) => {
    await supabase.from('collaborations').update({ is_featured: !current }).eq('id', id);
    setCollaborations(prev => prev.map(c => c.id === id ? { ...c, is_featured: !current } : c));
  }, []);

  const deleteCollab = useCallback(async (id: string) => {
    if (!confirm('Supprimer?')) return;
    await supabase.from('collaborations').delete().eq('id', id);
    setCollaborations(prev => prev.filter(c => c.id !== id));
  }, []);

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-white/60 text-sm">Chargement...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero */}
      <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <span className="inline-block text-cyan-400 text-xs font-bold tracking-widest uppercase border border-cyan-400/50 px-3 py-1 bg-white/5 rounded-full mb-4">Admin</span>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Collaborations</h1>
          <p className="text-white/60">{filtered.length} partenaire{filtered.length !== 1 ? 's' : ''}</p>
          <div className="w-16 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto mt-6"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto">
          
          <Link href="/admin" className="inline-flex items-center text-cyan-400 hover:text-cyan-300 mb-8 text-sm transition-colors group">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Dashboard</span>
          </Link>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-8 border-b border-white/10">
            <h2 className="text-2xl font-bold">Liste</h2>
            <Link
              href="/admin/collaborations/new"
              className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-5 py-2 rounded-lg font-semibold text-sm transition-all"
            >
              + Nouvelle
            </Link>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
            />
            <select
              value={categoryFilter}
              onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
              className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50 text-sm"
            >
              <option value="all">Toutes catégories</option>
              {categories.map(cat => (<option key={cat} value={cat}>{cat}</option>))}
            </select>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50 text-sm"
            >
              <option value="all">Tous statuts</option>
              <option value="active">Actives</option>
              <option value="inactive">Inactives</option>
            </select>
          </div>

          {/* Main Layout */}
          {filtered.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center">
              <p className="text-white/60">Aucune collaboration</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* List */}
              <div className="lg:col-span-2 space-y-3 max-h-[70vh] overflow-y-auto">
                {paginated.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      selectedId === c.id
                        ? 'bg-cyan-600/20 border-cyan-500/50'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {c.logo && (
                        <div className="relative w-12 h-12 bg-white/5 rounded-lg flex-shrink-0 overflow-hidden">
                          <Image src={c.logo} alt={c.name} fill className="object-contain p-1" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{c.name}</p>
                        <p className="text-xs text-white/60 truncate">{c.category}</p>
                        <div className="flex gap-2 mt-2">
                          <span className={`text-xs px-2 py-0.5 rounded border ${c.is_active ? 'bg-green-600/20 border-green-500/30 text-green-400' : 'bg-gray-600/20 border-gray-500/30 text-gray-400'}`}>
                            {c.is_active ? '✓ Actif' : '◯ Inactif'}
                          </span>
                          {c.is_featured && (
                            <span className="text-xs px-2 py-0.5 rounded border bg-yellow-600/20 border-yellow-500/30 text-yellow-400">
                              ⭐ En avant
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Sidebar Details */}
              {selected && (
                <div className="lg:col-span-1">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-5 sticky top-24 space-y-4">
                    {selected.featured_image && (
                      <div className="relative w-full h-32 bg-white/5 rounded-lg overflow-hidden">
                        <Image src={selected.featured_image} alt={selected.name} fill className="object-cover" />
                      </div>
                    )}
                    
                    <div>
                      <p className="text-xs text-white/40 font-bold uppercase mb-1">Nom</p>
                      <p className="font-semibold text-sm">{selected.name}</p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40 font-bold uppercase mb-1">Catégorie</p>
                      <p className="text-sm text-white/80">{selected.category}</p>
                    </div>

                    <div>
                      <p className="text-xs text-white/40 font-bold uppercase mb-1">Description</p>
                      <p className="text-xs text-white/60 line-clamp-3">{selected.description}</p>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-2">
                      <p className="text-xs text-white/40 font-bold uppercase">📊 Stats</p>
                      <p className="text-xs text-white/60">Vues: {selected.view_count}</p>
                      <p className="text-xs text-white/60">Créée: {new Date(selected.created_at).toLocaleDateString('fr-FR')}</p>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2 pt-4 border-t border-white/10">
                      <Link
                        href={`/admin/collaborations/${selected.id}/edit`}
                        className="block text-center bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
                      >
                        ✏️ Modifier
                      </Link>
                      <button
                        onClick={() => toggleStatus(selected.id, selected.is_active)}
                        className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                          selected.is_active
                            ? 'bg-gray-600/20 hover:bg-gray-600/30 border-gray-500/30 text-gray-400'
                            : 'bg-green-600/20 hover:bg-green-600/30 border-green-500/30 text-green-400'
                        }`}
                      >
                        {selected.is_active ? '◯ Désactiver' : '✓ Activer'}
                      </button>
                      <button
                        onClick={() => toggleFeatured(selected.id, selected.is_featured)}
                        className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                          selected.is_featured
                            ? 'bg-yellow-600/20 hover:bg-yellow-600/30 border-yellow-500/30 text-yellow-400'
                            : 'bg-gray-600/20 hover:bg-gray-600/30 border-gray-500/30 text-gray-400'
                        }`}
                      >
                        {selected.is_featured ? '⭐ Retirer en avant' : '⭐ Mettre en avant'}
                      </button>
                      <button
                        onClick={() => deleteCollab(selected.id)}
                        className="w-full bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
                      >
                        🗑️ Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Pagination */}
          {maxPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
              >
                ←
              </button>
              <span className="text-white/60 text-xs">{page} / {maxPages}</span>
              <button
                disabled={page === maxPages}
                onClick={() => setPage(p => p + 1)}
                className="bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
              >
                →
              </button>
            </div>
          )}

        </div>
      </section>

    </main>
  );
}