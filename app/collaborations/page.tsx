'use client';

import { useState, useEffect, useMemo } from 'react';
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
  is_active: boolean;
};

const ITEMS_PER_PAGE = 12;

export default function CollaborationsPage() {
  const supabase = createClient();
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchCollaborations = async () => {
      try {
        const { data } = await supabase
          .from('collaborations')
          .select('*')
          .eq('is_active', true)
          .order('name', { ascending: true });
        setCollaborations(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCollaborations();
  }, []);

  const categories = useMemo(() => {
    const cats = collaborations.map(c => c.category);
    return [...new Set(cats)].sort();
  }, [collaborations]);

  const filteredCollaborations = useMemo(() => {
    return collaborations.filter(collab => {
      const matchesSearch = collab.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           collab.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || collab.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [collaborations, searchTerm, selectedCategory]);

  const totalPages = Math.ceil(filteredCollaborations.length / ITEMS_PER_PAGE);
  const paginatedCollaborations = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCollaborations.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCollaborations, currentPage]);

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-white/60">Chargement des collaborations...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-4 md:px-6 py-20 text-center border-b border-white/10">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Nos <span className="text-cyan-400">Collaborations</span>
          </h1>
          <p className="text-xl text-white/60 mb-2">
            Decouvrez nos partenaires strategiques et collaborateurs
          </p>
          <p className="text-sm text-white/40">
            {filteredCollaborations.length} partenaire{filteredCollaborations.length > 1 ? 's' : ''}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-12">
        <div className="max-w-7xl mx-auto">
          
          {/* Filters */}
          <div className="mb-12 space-y-4">
            {/* Search */}
            <div>
              <input
                type="text"
                placeholder="Rechercher une collaboration..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50 text-sm"
              />
            </div>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setSelectedCategory('');
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    !selectedCategory
                      ? 'bg-cyan-600 text-white'
                      : 'bg-white/5 text-white/80 hover:bg-white/10'
                  }`}
                >
                  Toutes les categories
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedCategory === cat
                        ? 'bg-cyan-600 text-white'
                        : 'bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Grid or Empty State */}
          {paginatedCollaborations.length > 0 ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {paginatedCollaborations.map(collab => (
                  <Link key={collab.id} href={`/collaborations/${collab.slug}`} className="group">
                    <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/50 rounded-lg overflow-hidden transition-all duration-300 hover:bg-white/[0.08]">
                      
                      {/* Logo Area */}
                      {collab.logo && (
                        <div className="relative w-full h-40 bg-white/5 overflow-hidden">
                          <img
                            src={collab.logo}
                            alt={collab.name}
                            className="w-full h-full object-contain p-4"
                          />
                        </div>
                      )}

                      {/* Content */}
                      <div className="p-6 space-y-3">
                        <div>
                          <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
                            {collab.category}
                          </p>
                          <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                            {collab.name}
                          </h3>
                        </div>

                        <p className="text-white/60 text-sm line-clamp-2">
                          {collab.description}
                        </p>

                        <div className="pt-3 border-t border-white/10">
                          <span className="inline-flex items-center gap-2 text-cyan-400 text-sm font-medium group-hover:gap-3 transition-all">
                            Voir le detail
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12 pt-12 border-t border-white/10">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 text-white rounded-lg text-sm transition-colors"
                  >
                    ← Precedent
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                          currentPage === page
                            ? 'bg-cyan-600 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-white/80'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 text-white rounded-lg text-sm transition-colors"
                  >
                    Suivant →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="mb-6">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-white/60 mb-4 text-lg">Aucune collaboration ne correspond a votre recherche</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('');
                    setCurrentPage(1);
                  }}
                  className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-lg text-sm transition-colors"
                >
                  Reinitialiser les filtres
                </button>
                <Link
                  href="/collaborations"
                  className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium rounded-lg text-sm transition-colors text-center"
                >
                  Voir toutes les collaborations
                </Link>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 md:px-6 py-20 border-t border-white/10">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold">
            Vous souhaitez <span className="text-cyan-400">collaborer</span> avec nous ?
          </h2>
          
          <p className="text-xl text-white/60">
            Contactez-nous pour discuter de vos projets et explorer les opportunites de partenariat avec Big Factory.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link 
              href="/contact" 
              className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white font-semibold rounded-lg transition-all duration-300 text-center"
            >
              Nous contacter
            </Link>
            <a 
              href="mailto:bigfactory.corp@gmail.com" 
              className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-lg transition-all duration-300 text-center"
            >
              Email directe
            </a>
          </div>

          <p className="text-sm text-white/40 pt-4">
          bigfactory.corp@gmail.com
          </p>
        </div>
      </section>

    </main>
  );
}