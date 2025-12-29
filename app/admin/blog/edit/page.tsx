'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Image from 'next/image';
import Link from 'next/link';

type ContentBlock = {
  id: string;
  type: 'text' | 'image' | 'link';
  content: string;
  linkUrl?: string;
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
  const searchParams = useSearchParams();
  const postId = searchParams.get('id');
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
      router.push('/admin/blog');
      return;
    }

    const fetchPost = async () => {
      setLoading(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (error || !data) {
        router.push('/admin/blog');
        return;
      }

      // Parser le contenu s'il est en JSON string
      const parsedData = {
        ...data,
        content: typeof data.content === 'string' ? JSON.parse(data.content) : data.content
      };

      setForm(parsedData as BlogPost);
      setLoading(false);
    };

    fetchPost();
  }, [isAdmin, adminLoading, postId, router]);

  if (loading || !form) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Chargement de l'article...</p>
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

  const handleContentChange = (id: string, newContent: string, linkUrl?: string) => {
    setForm(prev => prev ? {
      ...prev,
      content: prev.content.map(block => 
        block.id === id ? { ...block, content: newContent, linkUrl: linkUrl ?? block.linkUrl } : block
      )
    } : null);
  };

  const addBlock = (type: 'text' | 'image' | 'link') => {
    const newId = Date.now().toString();
    setForm(prev => prev ? {
      ...prev,
      content: [...prev.content, { id: newId, type, content: '', linkUrl: '' }]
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
      const { error } = await supabase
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

      if (error) throw error;
      router.push('/admin/blog');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
              ✏️ Modifier l'article
            </h1>
            <p className="text-white/50 text-sm">ID: {form.id.substring(0, 8)}...</p>
          </div>
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/50 text-white px-4 py-2 rounded-lg transition-all duration-300"
          >
            ← Retour
          </Link>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6 flex items-start gap-3">
            <div className="text-xl mt-0.5">⚠️</div>
            <div>
              <p className="font-medium">Erreur</p>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Éditeur */}
          <div className="lg:col-span-2">
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
              
              {/* Infos générales */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-cyan-400">📋</span>
                  Informations
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-2 font-medium">Titre *</label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={handleTitleChange}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/60 mb-2 font-medium">Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm(prev => prev ? { ...prev, slug: e.target.value } : null)}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 text-white/60 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/60 mb-2 font-medium">Extrait</label>
                    <textarea
                      value={form.excerpt || ''}
                      onChange={(e) => setForm(prev => prev ? { ...prev, excerpt: e.target.value } : null)}
                      placeholder="Courte description (meta description)"
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none transition-all duration-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-2 font-medium">Catégorie</label>
                      <input
                        type="text"
                        value={form.category || ''}
                        onChange={(e) => setForm(prev => prev ? { ...prev, category: e.target.value } : null)}
                        placeholder="ex: Technologie"
                        className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm text-white/60 mb-2 font-medium">Image de couverture</label>
                      <input
                        type="url"
                        value={form.cover_image || ''}
                        onChange={(e) => setForm(prev => prev ? { ...prev, cover_image: e.target.value } : null)}
                        placeholder="URL de l'image"
                        className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Contenu */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="text-cyan-400">📝</span>
                    Contenu
                  </h2>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addBlock('text')}
                      className="text-sm bg-cyan-600 hover:bg-cyan-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                    >
                      + Texte
                    </button>
                    <button
                      type="button"
                      onClick={() => addBlock('link')}
                      className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                    >
                      + Lien
                    </button>
                    <button
                      type="button"
                      onClick={() => addBlock('image')}
                      className="text-sm bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
                    >
                      + Image
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {form.content.map((block, index) => (
                    <div key={block.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-lg p-4 transition-colors duration-300 group">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-white/60 font-medium">
                          {block.type === 'text' ? '📝 Texte' : block.type === 'link' ? '🔗 Lien' : '🖼️ Image'}
                        </span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => moveBlock(block.id, 'up')}
                              className="text-xs bg-white/10 hover:bg-cyan-500/30 hover:text-cyan-400 px-2 py-1 rounded transition-all duration-300"
                              title="Déplacer vers le haut"
                            >
                              ↑
                            </button>
                          )}
                          {index < form.content.length - 1 && (
                            <button
                              type="button"
                              onClick={() => moveBlock(block.id, 'down')}
                              className="text-xs bg-white/10 hover:bg-cyan-500/30 hover:text-cyan-400 px-2 py-1 rounded transition-all duration-300"
                              title="Déplacer vers le bas"
                            >
                              ↓
                            </button>
                          )}
                          {form.content.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBlock(block.id)}
                              className="text-xs bg-red-500/20 hover:bg-red-500/40 text-red-400 px-2 py-1 rounded transition-all duration-300"
                              title="Supprimer ce bloc"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      {block.type === 'text' ? (
                        <textarea
                          value={block.content}
                          onChange={(e) => handleContentChange(block.id, e.target.value)}
                          placeholder="Écrivez votre texte..."
                          rows={6}
                          className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none font-mono whitespace-pre-wrap text-sm transition-all duration-300"
                        />
                      ) : block.type === 'link' ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={block.content}
                            onChange={(e) => handleContentChange(block.id, e.target.value, block.linkUrl)}
                            placeholder="Texte du lien (ex: Cliquez ici)"
                            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                          />
                          <input
                            type="url"
                            value={block.linkUrl || ''}
                            onChange={(e) => handleContentChange(block.id, block.content, e.target.value)}
                            placeholder="URL (ex: https://example.com)"
                            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                          />
                        </div>
                      ) : (
                        <input
                          type="url"
                          value={block.content}
                          onChange={(e) => handleContentChange(block.id, e.target.value)}
                          placeholder="URL de l'image"
                          className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Boutons d'action */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  onClick={(e) => handleSubmit(e, false)}
                  disabled={saving}
                  className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/10"
                >
                  {saving ? '⏳ Sauvegarde...' : '💾 Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e as any, true)}
                  disabled={saving}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-cyan-500/25"
                >
                  {saving ? '⏳ Publication...' : '🚀 Publier'}
                </button>
              </div>
            </form>
          </div>

          {/* Préview */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-cyan-400">👁️</span>
                Aperçu
              </h2>
              
              <div className="space-y-4 text-sm">
                {form.cover_image && (
                  <div className="relative w-full h-40 rounded-lg overflow-hidden border border-white/10 hover:border-white/20 transition-colors duration-300">
                    <Image
                      src={form.cover_image}
                      alt={form.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                {form.category && (
                  <span className="inline-block bg-gradient-to-r from-cyan-600/40 to-blue-600/40 text-cyan-300 text-xs font-bold px-3 py-1.5 rounded-full border border-cyan-500/30">
                    {form.category}
                  </span>
                )}

                <h3 className="text-lg font-bold text-white line-clamp-3">
                  {form.title}
                </h3>

                <p className="text-white/60 text-xs line-clamp-3">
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
                  <div className="space-y-2">
                    {form.content.map((block, i) => (
                      <div key={block.id} className="text-xs text-white/50 truncate hover:text-white/70 transition-colors">
                        {block.type === 'text' ? '📝' : block.type === 'link' ? '🔗' : '🖼️'} Bloc {i + 1}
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
    </main>
  );
}