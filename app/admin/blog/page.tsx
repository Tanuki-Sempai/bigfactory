'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  status: 'draft' | 'published';
  content: { type: string; content: string }[];
  published_at: string;
};

export default function AdminBlogPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    if (!adminLoading && !isAdmin) router.push('/dashboard');
  }, [isAdmin, adminLoading, router]);

  useEffect(() => {
    if (isAdmin) fetchPosts();
  }, [isAdmin]);

  useEffect(() => {
    applyFilters();
  }, [posts, search, status, category]);

  const fetchPosts = async () => {
    setLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('published_at', { ascending: false });

    if (!error && data) {
      setPosts(data);
    } else {
      console.error('Error fetching posts:', error);
      setPosts([]);
    }

    setLoading(false);
  };

  const applyFilters = () => {
    let data = [...posts];

    if (search) {
      data = data.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.excerpt?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== 'all') {
      data = data.filter(p => p.status === status);
    }

    if (category !== 'all') {
      data = data.filter(p => p.category === category);
    }

    setFilteredPosts(data);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const supabase = createClient();
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';

    const { error } = await supabase
      .from('blog_posts')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      fetchPosts();
    }
  };

  const deletePost = async (id: string, title: string) => {
    if (!confirm(`Supprimer "${title}" ?`)) return;

    const supabase = createClient();
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id);

    if (!error) {
      fetchPosts();
    }
  };

  const categories = [...new Set(posts.map(p => p.category).filter((c): c is string => c !== null))];

  if (adminLoading || !isAdmin) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement...</div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-16 md:py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-xs md:text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-3 py-2 md:px-4 md:py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white">
            Gestion du<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              blog
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-8">
            {filteredPosts.length} article{filteredPosts.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto">

          {/* Back Link & New Article Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 md:mb-12">
            <Link
              href="/admin"
              className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
            >
              <span className="group-hover:-translate-x-1 transition-transform">←</span>
              <span className="ml-2">Retour au dashboard</span>
            </Link>
            <Link
              href="/admin/blog/new"
              className="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 md:px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 text-center"
            >
              + Nouvel article
            </Link>
          </div>

          {/* Filters Section */}
          <div className="mb-8 md:mb-12 pb-8 md:pb-12 border-b border-white/10">
            <p className="text-white/40 text-xs md:text-sm font-bold mb-4 md:mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Titre ou extrait..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Statut</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Tous</option>
                  <option value="published">Publiés</option>
                  <option value="draft">Brouillons</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Catégorie</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Toutes</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Content - Desktop Table / Mobile Cards */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="inline-flex flex-col items-center">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white/60 text-sm">Chargement des articles...</p>
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg mb-6">Aucun article trouvé</p>
              <Link
                href="/admin/blog/new"
                className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 md:px-8 py-3 rounded-lg font-semibold transition-all"
              >
                Créer le premier article
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Article</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Catégorie</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredPosts.map(post => (
                      <tr key={post.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-14 h-14 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                              {post.cover_image && (
                                <Image
                                  src={post.cover_image}
                                  alt={post.title}
                                  fill
                                  className="object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">{post.title}</p>
                              <p className="text-xs text-white/40 truncate">{post.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {post.category || <span className="text-white/40">—</span>}
                        </td>
                        <td className="px-6 py-4 text-white/60 text-sm">
                          {new Date(post.published_at).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleStatus(post.id, post.status)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              post.status === 'published'
                                ? 'bg-green-600/20 border-green-500/30 text-green-400 hover:border-green-500/50'
                                : 'bg-white/10 border-white/20 text-white/60 hover:border-white/30'
                            }`}
                          >
                            {post.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-3">
                            <Link
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              className="text-white/60 hover:text-white transition-colors text-sm font-semibold"
                            >
                              👁️
                            </Link>
                            <Link
                              href={`/admin/blog/${post.id}/edit`}
                              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                            >
                              ✏️
                            </Link>
                            <button
                              onClick={() => deletePost(post.id, post.title)}
                              className="text-red-400 hover:text-red-300 transition-colors text-sm font-semibold"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredPosts.map(post => (
                  <div key={post.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors">
                    <div className="flex gap-4 mb-3">
                      {post.cover_image && (
                        <div className="relative w-16 h-16 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={post.cover_image}
                            alt={post.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white truncate text-sm">{post.title}</p>
                        <p className="text-xs text-white/40 truncate mb-2">{post.slug}</p>
                        <div className="flex flex-wrap gap-2">
                          {post.category && (
                            <span className="text-xs bg-white/10 text-white/70 px-2 py-1 rounded">{post.category}</span>
                          )}
                          <span 
                            onClick={() => toggleStatus(post.id, post.status)}
                            className={`text-xs font-bold px-2 py-1 rounded cursor-pointer transition-all border ${
                              post.status === 'published'
                                ? 'bg-green-600/20 border-green-500/30 text-green-400'
                                : 'bg-white/10 border-white/20 text-white/60'
                            }`}
                          >
                            {post.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-white/50 mb-3">
                      {new Date(post.published_at).toLocaleDateString('fr-FR')}
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="flex-1 text-center bg-white/10 hover:bg-white/20 text-white/80 text-xs font-semibold py-2 rounded transition-colors"
                      >
                        👁️ Voir
                      </Link>
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="flex-1 text-center bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 text-xs font-semibold py-2 rounded transition-colors"
                      >
                        ✏️ Modifier
                      </Link>
                      <button
                        onClick={() => deletePost(post.id, post.title)}
                        className="flex-1 text-center bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-semibold py-2 rounded transition-colors"
                      >
                        🗑️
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