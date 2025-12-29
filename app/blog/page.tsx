'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  published_at: string;
};

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredPosts(posts);
    } else {
      setFilteredPosts(posts.filter(p => p.category === selectedCategory));
    }
  }, [selectedCategory, posts]);

  const fetchPosts = async () => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, cover_image, category, published_at') 
      .eq('status', 'published')
      .order('published_at', { ascending: false }); 

    if (!error && data) {
      setPosts(data);
      setFilteredPosts(data);
    }

    setLoading(false);
  };

  const categories = [...new Set(posts.map(p => p.category).filter(Boolean))];

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Blog
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Big Factory<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              Blog
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            Actualités, coulisses et inspirations
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      <div className="container mx-auto px-6 max-w-6xl">

        {/* FILTERS - AÉRÉS */}
        {categories.length > 0 && (
          <div className="mb-16 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-medium mb-6 uppercase tracking-wider">Catégories</p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                  selectedCategory === 'all'
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                    : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
                }`}
              >
                Tous les articles
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat!)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                    selectedCategory === cat
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                      : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading ? (
          <div className="py-24 text-center">
            <p className="text-white/40 text-lg">Chargement des articles...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-white/40 text-lg">Aucun article pour le moment</p>
          </div>
        ) : (
          <>
            {/* ARTICLES EN GRID AÉRÉ */}
            <div className="space-y-8 mb-20">
              {filteredPosts.map((post, idx) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group block"
                >
                  <article className="flex flex-col md:flex-row gap-8 p-8 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 hover:border-cyan-500/30">
                    
                    {/* IMAGE - À GAUCHE SUR DESKTOP */}
                    {post.cover_image && (
                      <div className="flex-shrink-0 w-full md:w-80 h-48 md:h-64 relative rounded-lg overflow-hidden border border-white/10">
                        <Image
                          src={post.cover_image}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}

                    {/* CONTENU - À DROITE SUR DESKTOP */}
                    <div className={`flex flex-col justify-between ${post.cover_image ? 'md:flex-1' : 'w-full'}`}>
                      
                      {/* METADATA */}
                      <div className="mb-4 flex flex-wrap items-center gap-3">
                        {post.category && (
                          <span className="inline-block bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full">
                            {post.category}
                          </span>
                        )}
                        <span className="text-white/40 text-xs font-light">
                          {new Date(post.published_at).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      {/* TITRE */}
                      <h2 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-cyan-400 transition-colors duration-300 leading-snug">
                        {post.title}
                      </h2>

                      {/* EXCERPT */}
                      {post.excerpt && (
                        <p className="text-white/60 text-base leading-relaxed mb-6 line-clamp-3">
                          {post.excerpt}
                        </p>
                      )}

                      {/* CTA */}
                      <div>
                        <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                          Lire l'article
                          <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}