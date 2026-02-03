'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

type ContentBlock = {
  id: string;
  type: 'text' | 'image' | 'link' | 'gallery';
  content: string;
  linkUrl?: string;
  galleryImages?: string[];
};

export default function NewBlogPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState('');
  const [blocks, setBlocks] = useState<ContentBlock[]>([
    { id: '1', type: 'text', content: '' }
  ]);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value));
    }
  };

  const addBlock = (type: ContentBlock['type']) => {
    const newId = Date.now().toString();
    setBlocks([...blocks, { 
      id: newId, 
      type, 
      content: '',
      ...(type === 'link' && { linkUrl: '' }),
      ...(type === 'gallery' && { galleryImages: [] })
    }]);
  };

  const updateBlock = (id: string, content: string, linkUrl?: string, galleryImages?: string[]) => {
    setBlocks(blocks.map(block => 
      block.id === id 
        ? { ...block, content, linkUrl: linkUrl ?? block.linkUrl, galleryImages: galleryImages ?? block.galleryImages }
        : block
    ));
  };

  const removeBlock = (id: string) => {
    if (blocks.length <= 1) {
      setError('Vous devez garder au moins un bloc');
      return;
    }
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(b => b.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === blocks.length - 1)) {
      return;
    }
    const newBlocks = [...blocks];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
    setBlocks(newBlocks);
  };

  const handleSubmit = async (e: React.FormEvent, publish: boolean) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Le titre est requis');
      return;
    }
    
    if (!slug.trim()) {
      setError('Le slug est requis');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const supabase = createClient();
      
      const { error: dbError } = await supabase
        .from('blog_posts')
        .insert({
          title,
          slug,
          excerpt: excerpt || null,
          cover_image: coverImage || null,
          category: category || null,
          content: JSON.stringify(blocks),
          status: publish ? 'published' : 'draft',
          published_at: publish ? new Date().toISOString() : null
        });

      if (dbError) {
        throw dbError;
      }

      router.push('/admin/blog');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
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
                ✍️ Nouvel article
              </h1>
              <p className="text-white/50 text-sm">Créez et publiez votre contenu</p>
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
                      value={title}
                      onChange={e => handleTitleChange(e.target.value)}
                      placeholder="Titre de l'article..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Slug *</label>
                    <input
                      type="text"
                      value={slug}
                      onChange={e => setSlug(e.target.value)}
                      placeholder="url-de-larticle"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                    <p className="text-xs text-white/40 mt-1">Auto-généré depuis le titre</p>
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Extrait</label>
                    <textarea
                      value={excerpt}
                      onChange={e => setExcerpt(e.target.value)}
                      placeholder="Courte description de l'article..."
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 resize-none transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Image de couverture</label>
                    <input
                      type="url"
                      value={coverImage}
                      onChange={e => setCoverImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/80 font-medium mb-2">Catégorie</label>
                    <input
                      type="text"
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      placeholder="Ex: News, Actualité..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Contenu */}
                <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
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
                        onClick={() => addBlock('link')}
                        className="text-xs bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors duration-300 font-medium"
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
                    {blocks.map((block, index) => (
                      <div key={block.id} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-lg p-4 transition-colors duration-300 group">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs md:text-sm text-white/60 font-medium">
                            {block.type === 'text' ? '📝 Texte' : block.type === 'link' ? '🔗 Lien' : block.type === 'image' ? '🖼️ Image' : '🎞️ Galerie'}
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
                            {index < blocks.length - 1 && (
                              <button
                                type="button"
                                onClick={() => moveBlock(block.id, 'down')}
                                className="text-xs bg-white/10 hover:bg-cyan-500/30 hover:text-cyan-400 px-2 py-1 rounded transition-all duration-300"
                                title="Descendre"
                              >
                                ↓
                              </button>
                            )}
                            {blocks.length > 1 && (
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

                        {block.type === 'text' && (
                          <textarea
                            value={block.content}
                            onChange={(e) => updateBlock(block.id, e.target.value)}
                            placeholder="Écrivez votre texte..."
                            rows={5}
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
              </form>
            </div>

            {/* Préview */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 md:p-6 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span>👁️</span> Aperçu
                </h2>
                
                <div className="space-y-4 text-sm">
                  {coverImage && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-white/10 bg-white/5">
                      <img src={coverImage} alt={title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {category && (
                    <span className="inline-block bg-gradient-to-r from-cyan-600/40 to-blue-600/40 text-cyan-300 text-xs font-bold px-3 py-1.5 rounded-full border border-cyan-500/30">
                      {category}
                    </span>
                  )}

                  <h3 className="text-base font-bold text-white line-clamp-3">
                    {title || 'Titre de l\'article'}
                  </h3>

                  <p className="text-white/60 text-xs line-clamp-2">
                    {excerpt || 'Pas d\'extrait'}
                  </p>

                  <div className="pt-4 border-t border-white/10">
                    <p className="text-white/40 text-xs mb-2 font-medium">Contenu:</p>
                    <div className="space-y-1">
                      {blocks.map((block, i) => (
                        <div key={block.id} className="text-xs text-white/50 truncate">
                          {block.type === 'text' ? '📝' : block.type === 'link' ? '🔗' : block.type === 'image' ? '🖼️' : '🎞️'} Bloc {i + 1}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}