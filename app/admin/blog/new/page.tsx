'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

type BlogFormData = {
  title: string;
  slug: string;
  excerpt: string;
  cover_image: string;
  category: string;
  content: ContentBlock[];
  status: 'draft' | 'published';
};

const LAYOUT_TEMPLATES = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Texte simple et épuré',
    blocks: [
      { id: '1', type: 'text' as const, content: 'Entrez votre premier paragraphe ici...' }
    ]
  },
  {
    id: 'image-heavy',
    name: 'Riche en images',
    description: 'Texte + images alternés',
    blocks: [
      { id: '1', type: 'text' as const, content: 'Premiers paragraphes...' },
      { id: '2', type: 'image' as const, content: '' },
      { id: '3', type: 'text' as const, content: 'Texte après image...' },
      { id: '4', type: 'image' as const, content: '' }
    ]
  },
  {
    id: 'story',
    name: 'Storytelling',
    description: 'Narration progressive',
    blocks: [
      { id: '1', type: 'text' as const, content: 'Introduction & contexte...' },
      { id: '2', type: 'image' as const, content: '' },
      { id: '3', type: 'text' as const, content: 'Développement de l\'histoire...' },
      { id: '4', type: 'text' as const, content: 'Conclusion et insights...' }
    ]
  }
];

export default function BlogEditorPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();

  const [form, setForm] = useState<BlogFormData>({
    title: '',
    slug: '',
    excerpt: '',
    cover_image: '',
    category: '',
    content: [{ id: '1', type: 'text', content: '', linkUrl: '' }],
    status: 'draft'
  });

  const [showTemplates, setShowTemplates] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (adminLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Vérification des permissions...</p>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-white/80">Accès refusé</p>
          <Link href="/admin" className="inline-flex items-center text-cyan-400 hover:text-cyan-300 transition-colors">
            ← Retour au dashboard
          </Link>
        </div>
      </main>
    );
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setForm(prev => ({
      ...prev,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 100)
    }));
  };

  const handleContentChange = (id: string, newContent: string, linkUrl?: string) => {
    setForm(prev => ({
      ...prev,
      content: prev.content.map(block => 
        block.id === id ? { ...block, content: newContent, linkUrl: linkUrl ?? block.linkUrl } : block
      )
    }));
  };

  const addBlock = (type: 'text' | 'image' | 'link') => {
    const newId = Date.now().toString();
    setForm(prev => ({
      ...prev,
      content: [...prev.content, { id: newId, type, content: '', linkUrl: '' }]
    }));
  };

  const removeBlock = (id: string) => {
    if (form.content.length <= 1) {
      alert('Vous devez garder au moins un bloc');
      return;
    }
    setForm(prev => ({
      ...prev,
      content: prev.content.filter(block => block.id !== id)
    }));
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    setForm(prev => {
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

  const applyTemplate = (template: typeof LAYOUT_TEMPLATES[0]) => {
    setForm(prev => ({
      ...prev,
      content: template.blocks.map((block, i) => ({
        ...block,
        id: `${Date.now()}-${i}`,
        linkUrl: ''
      }))
    }));
    setShowTemplates(false);
  };

  const handleSubmit = async (e: React.FormEvent, publish: boolean) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!form.title.trim()) {
        throw new Error('Le titre est requis');
      }
      if (!form.slug.trim()) {
        throw new Error('Le slug est requis');
      }

      const supabase = createClient();
      const { error: dbError } = await supabase.from('blog_posts').insert({
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        cover_image: form.cover_image,
        category: form.category,
        content: JSON.stringify(form.content),
        status: publish ? 'published' : 'draft',
        published_at: publish ? new Date().toISOString() : null
      });

      if (dbError) {
        throw dbError;
      }

      router.push('/admin/blog');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors de la création de l\'article');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <div className="container mx-auto px-6 py-12">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
              ✍️ Nouvel article
            </h1>
            <p className="text-white/50 text-sm">Créez et publiez votre contenu</p>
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
                      placeholder="Titre de l'article"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/60 mb-2 font-medium">Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 text-white/60 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/60 mb-2 font-medium">Extrait</label>
                    <textarea
                      value={form.excerpt}
                      onChange={(e) => setForm(prev => ({ ...prev, excerpt: e.target.value }))}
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
                        value={form.category}
                        onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="ex: Technologie"
                        className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm text-white/60 mb-2 font-medium">Image de couverture</label>
                      <input
                        type="url"
                        value={form.cover_image}
                        onChange={(e) => setForm(prev => ({ ...prev, cover_image: e.target.value }))}
                        placeholder="URL de l'image"
                        className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sélection du template */}
              {showTemplates && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <span className="text-cyan-400">🎨</span>
                    Choisir un modèle de mise en page
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {LAYOUT_TEMPLATES.map(template => (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => applyTemplate(template)}
                        className="p-4 bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-white/10 rounded-lg text-left transition-all duration-300 group"
                      >
                        <h3 className="font-bold mb-1 group-hover:text-cyan-400 transition-colors">{template.name}</h3>
                        <p className="text-sm text-white/60">{template.description}</p>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTemplates(false)}
                    className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors"
                  >
                    → Commencer sans modèle
                  </button>
                </div>
              )}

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
                  disabled={loading || !form.title || !form.slug}
                  className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/10"
                >
                  {loading ? '⏳ Enregistrement...' : '💾 Enregistrer en brouillon'}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e as any, true)}
                  disabled={loading || !form.title || !form.slug}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-cyan-500/25"
                >
                  {loading ? '⏳ Publication...' : '🚀 Publier'}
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
                  {form.title || 'Titre de l\'article'}
                </h3>

                <p className="text-white/60 text-xs line-clamp-3">
                  {form.excerpt || 'Votre extrait...'}
                </p>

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

                <div className="pt-4 border-t border-white/10">
                  <p className="text-white/40 text-xs font-medium mb-1">Slug:</p>
                  <p className="text-white/60 text-xs font-mono break-all bg-white/5 p-2 rounded border border-white/10">
                    {form.slug || 'auto-genere'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}