'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';

type ContentBlock = {
  id: string;
  type: 'text' | 'image' | 'link' | 'heading' | 'gallery';
  content: string;
  linkUrl?: string;
  galleryImages?: string[];
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  content: ContentBlock[];
  status: 'draft' | 'published';
  published_at: string | null;
};

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  
  // ✅ Gérer le fait que params est un Promise
  const postId = typeof params?.id === 'string' ? params.id : (params?.id as any)?.[0];
  
  const { isAdmin, loading: adminLoading } = useAdmin();

  const [form, setForm] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (!postId) {
      console.warn('No postId found in params:', params);
      router.push('/admin/blog');
      return;
    }

    const fetchPost = async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error: fetchError } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('id', postId)
          .single();

        if (fetchError || !data) {
          console.error('Error fetching post:', fetchError);
          router.push('/admin/blog');
          return;
        }

        const parsedData = {
          ...data,
          content: typeof data.content === 'string' ? JSON.parse(data.content) : data.content
        };

        setForm(parsedData as BlogPost);
      } catch (err) {
        console.error('Parse error:', err);
        router.push('/admin/blog');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [isAdmin, adminLoading, postId, router, params]);

  if (loading || !form) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Chargement de l'article...</p>
        </div>
      </main>
    );
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setForm(prev => prev ? {
      ...prev,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 100)
    } : null);
  };

  const updateBlock = (id: string, content: string, linkUrl?: string, galleryImages?: string[]) => {
    setForm(prev => prev ? {
      ...prev,
      content: prev.content.map(block => 
        block.id === id ? { ...block, content, linkUrl: linkUrl ?? block.linkUrl, galleryImages: galleryImages ?? block.galleryImages } : block
      )
    } : null);
  };

  const addBlock = (type: ContentBlock['type']) => {
    const newId = Date.now().toString();
    setForm(prev => prev ? {
      ...prev,
      content: [...prev.content, { id: newId, type, content: '', linkUrl: '', galleryImages: [] }]
    } : null);
  };

  const removeBlock = (id: string) => {
    if (form && form.content.length <= 1) {
      setError('Vous devez garder au moins un bloc');
      return;
    }
    setForm(prev => prev ? {
      ...prev,
      content: prev.content.filter(block => block.id !== id)
    } : null);
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    setForm(prev => {
      if (!prev) return null;
      const index = prev.content.findIndex(b => b.id === id);
      if ((direction === 'up' && index === 0) || (direction === 'down' && index === prev.content.length - 1)) {
        return prev;
      }
      const newContent = [...prev.content];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      [newContent[index], newContent[swapIndex]] = [newContent[swapIndex], newContent[index]];
      return { ...prev, content: newContent };
    });
  };

  const handleSubmit = async (e: React.FormEvent, publish: boolean) => {
    e.preventDefault();
    if (!form) return;
    
    setError('');
    setSaving(true);

    try {
      if (!form.title.trim()) {
        throw new Error('Le titre est requis');
      }
      if (!form.slug.trim()) {
        throw new Error('Le slug est requis');
      }

      const supabase = createClient();
      const { error: updateError } = await supabase
        .from('blog_posts')
        .update({
          title: form.title,
          slug: form.slug,
          excerpt: form.excerpt,
          cover_image: form.cover_image,
          category: form.category,
          content: JSON.stringify(form.content),
          status: publish ? 'published' : 'draft',
          published_at: publish ? (form.published_at || new Date().toISOString()) : form.published_at
        })
        .eq('id', form.id);

      if (updateError) throw updateError;
      router.push('/admin/blog');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const deleteArticle = async () => {
    if (!confirm(`Supprimer "${form!.title}" définitivement ?`)) return;

    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', form!.id);

      if (deleteError) throw deleteError;
      router.push('/admin/blog');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
                ✏️ Modifier l'article
              </h1>
              <p className="text-white/50 text-xs md:text-sm">ID: {form.id.substring(0, 8)}...</p>
            </div>
            <Link
              href="/admin/blog"
              className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/50 text-white px-4 py-2 rounded-lg transition-all duration-300 text-sm"
            >
              ← Retour
            </Link>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6 flex items-start gap-3 text-sm">
              <div className="text-xl mt-0.5 flex-shrink-0">⚠️</div>
              <div>
                <p className="font-medium">Erreur</p>
                <p className="text-red-300/80">{error}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            
            {/* Éditeur */}
            <div className="lg:col-span-2">
              <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
                
                {/* Infos générales */}
                <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span>ℹ️</span> Infos générales
                  </h2>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Titre *</label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={handleTitleChange}
                      placeholder="Titre de l'article..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Slug *</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={e => setForm(prev => prev ? { ...prev, slug: e.target.value } : null)}
                      placeholder="url-de-larticle"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Extrait</label>
                    <textarea
                      value={form.excerpt || ''}
                      onChange={e => setForm(prev => prev ? { ...prev, excerpt: e.target.value } : null)}
                      placeholder="Courte description de l'article..."
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Image de couverture</label>
                    <input
                      type="url"
                      value={form.cover_image || ''}
                      onChange={e => setForm(prev => prev ? { ...prev, cover_image: e.target.value } : null)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Catégorie</label>
                    <input
                      type="text"
                      value={form.category || ''}
                      onChange={e => setForm(prev => prev ? { ...prev, category: e.target.value } : null)}
                      placeholder="Ex: News, Actualité..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Contenu */}
                <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      <span>📝</span> Contenu
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => addBlock('text')}
                        className="text-xs bg-cyan-600 hover:bg-cyan-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                      >
                        + Texte
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock('heading')}
                        className="text-xs bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                      >
                        + Titre
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock('link')}
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                      >
                        + Lien
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock('image')}
                        className="text-xs bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                      >
                        + Image
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock('gallery')}
                        className="text-xs bg-pink-600 hover:bg-pink-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                      >
                        + Galerie
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 md:space-y-4">
                    {form.content.map((block, index) => (
                      <div key={block.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-lg p-4 transition-colors duration-300 group">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs md:text-sm text-white/60 font-medium">
                            {block.type === 'text' ? '📝 Texte' : block.type === 'heading' ? '📌 Titre' : block.type === 'link' ? '🔗 Lien' : block.type === 'image' ? '🖼️ Image' : '🎞️ Galerie'}
                          </span>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {index > 0 && (
                              <button
                                type="button"
                                onClick={() => moveBlock(block.id, 'up')}
                                className="text-xs bg-white/10 hover:bg-cyan-500/30 hover:text-cyan-400 px-2 py-1 rounded transition-all duration-300"
                                title="Monter"
                              >
                                ↑
                              </button>
                            )}
                            {index < form.content.length - 1 && (
                              <button
                                type="button"
                                onClick={() => moveBlock(block.id, 'down')}
                                className="text-xs bg-white/10 hover:bg-cyan-500/30 hover:text-cyan-400 px-2 py-1 rounded transition-all duration-300"
                                title="Descendre"
                              >
                                ↓
                              </button>
                            )}
                            {form.content.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeBlock(block.id)}
                                className="text-xs bg-red-500/20 hover:bg-red-500/40 text-red-400 px-2 py-1 rounded transition-all duration-300"
                                title="Supprimer"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>

                        {(block.type === 'text' || block.type === 'heading') && (
                          <textarea
                            value={block.content}
                            onChange={(e) => updateBlock(block.id, e.target.value)}
                            placeholder={block.type === 'heading' ? "Titre du bloc..." : "Écrivez votre texte..."}
                            rows={block.type === 'heading' ? 2 : 5}
                            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none font-mono text-sm transition-all"
                          />
                        )}

                        {block.type === 'link' && (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={block.content}
                              onChange={(e) => updateBlock(block.id, e.target.value, block.linkUrl)}
                              placeholder="Texte du lien (ex: Cliquez ici)"
                              className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                            />
                            <input
                              type="url"
                              value={block.linkUrl || ''}
                              onChange={(e) => updateBlock(block.id, block.content, e.target.value)}
                              placeholder="URL (ex: https://example.com)"
                              className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                            />
                          </div>
                        )}

                        {block.type === 'image' && (
                          <input
                            type="url"
                            value={block.content}
                            onChange={(e) => updateBlock(block.id, e.target.value)}
                            placeholder="URL de l'image"
                            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                          />
                        )}

                        {block.type === 'gallery' && (
                          <div className="space-y-3">
                            <p className="text-xs text-white/50">Entrez les URLs des images, une par ligne</p>
                            <textarea
                              value={(block.galleryImages || []).join('\n')}
                              onChange={(e) => {
                                const urls = e.target.value.split('\n').filter(url => url.trim());
                                updateBlock(block.id, '', undefined, urls);
                              }}
                              placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg&#10;..."
                              rows={5}
                              className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none font-mono text-sm transition-all"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    onClick={(e) => handleSubmit(e, false)}
                    disabled={saving}
                    className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    {saving ? '⏳ Sauvegarde...' : '💾 Enregistrer'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e as any, true)}
                    disabled={saving}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-cyan-500/25 text-sm"
                  >
                    {saving ? '⏳ Publication...' : '🚀 Publier'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={deleteArticle}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/25 text-sm"
                >
                  🗑️ Supprimer cet article
                </button>
              </form>
            </div>

            {/* Préview */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 md:p-6 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span>👁️</span> Aperçu
                </h2>
                
                <div className="space-y-4 text-sm">
                  {form.cover_image && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-white/10 bg-white/5">
                      <img src={form.cover_image} alt={form.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {form.category && (
                    <span className="inline-block bg-gradient-to-r from-cyan-600/40 to-blue-600/40 text-cyan-300 text-xs font-bold px-3 py-1.5 rounded-full border border-cyan-500/30">
                      {form.category}
                    </span>
                  )}

                  <h3 className="text-base font-bold text-white line-clamp-3">
                    {form.title}
                  </h3>

                  <p className="text-white/60 text-xs line-clamp-2">
                    {form.excerpt || 'Pas d\'extrait'}
                  </p>

                  <div className="pt-4 border-t border-white/10">
                    <p className="text-white/40 text-xs mb-2 font-medium">Statut:</p>
                    <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border ${
                      form.status === 'published'
                        ? 'bg-green-500/20 text-green-400 border-green-500/30'
                        : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                    }`}>
                      {form.status === 'published' ? '✓ Publié' : '⊘ Brouillon'}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <p className="text-white/40 text-xs mb-2 font-medium">Contenu:</p>
                    <div className="space-y-1">
                      {form.content.map((block, i) => (
                        <div key={block.id} className="text-xs text-white/50 truncate hover:text-white/70 transition-colors">
                          {block.type === 'text' ? '📝' : block.type === 'heading' ? '📌' : block.type === 'link' ? '🔗' : block.type === 'image' ? '🖼️' : '🎞️'} Bloc {i + 1}
                        </div>
                      ))}
                    </div>
                  </div>

                  {form.status === 'published' && (
                    <div className="pt-4 border-t border-white/10">
                      <Link
                        href={`/blog/${form.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-xs font-medium transition-colors"
                      >
                        🔗 Voir l'article →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}