'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

type Collaboration = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  long_description: string;
  logo: string;
  banner_image: string;
  featured_image: string;
  website: string;
  email: string;
  phone: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  twitter_url: string;
  tiktok_url: string;
  linkedin_url: string;
  spotify_url: string;
  soundcloud_url: string;
  video_url: string;
  spotify_playlist_uri: string;
  gallery_images: string[];
  employees_count: number | null;
  founded_year: number | null;
  country: string;
  city: string;
  services: string[];
  is_active: boolean;
};

export default function EditCollaborationPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const supabase = createClient();
  
  const [collabId, setCollabId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<Collaboration | null>(null);
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    params.then(p => setCollabId(p.id));
  }, [params]);

  useEffect(() => {
    if (!collabId) return;
    const fetch = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('collaborations').select('*').eq('id', collabId).single();
        if (fetchError) throw fetchError;
        setForm(data);
        if (data.logo) setImagePreviews(p => ({ ...p, logo: data.logo }));
        if (data.banner_image) setImagePreviews(p => ({ ...p, banner_image: data.banner_image }));
        if (data.featured_image) setImagePreviews(p => ({ ...p, featured_image: data.featured_image }));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [collabId]);

  const generateSlug = useCallback((name: string) => {
    return name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
  }, []);

  const handleImageFile = useCallback((field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !form) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const b64 = evt.target?.result as string;
      setForm(prev => prev ? { ...prev, [field]: b64 } : null);
      setImagePreviews(prev => ({ ...prev, [field]: b64 }));
    };
    reader.readAsDataURL(file);
  }, [form]);

  const handleImageUrl = useCallback((field: string, url: string) => {
    setForm(prev => prev ? { ...prev, [field]: url } : null);
    setImagePreviews(prev => ({ ...prev, [field]: url }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    setSaving(true);

    try {
      if (!form.name?.trim() || !form.category?.trim() || !form.description?.trim()) {
        throw new Error('Remplissez les champs requis');
      }

      const { error: updateError } = await supabase
        .from('collaborations').update(form).eq('id', collabId);
      if (updateError) throw updateError;

      router.push('/admin/collaborations');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }, [form, collabId, supabase, router]);

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-white/60">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!form) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'Non trouvée'}</p>
          <Link href="/admin/collaborations" className="text-cyan-400 hover:text-cyan-300 text-sm">← Retour</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12 border-b border-white/10">
        <Link href="/admin/collaborations" className="inline-flex items-center text-cyan-400 hover:text-cyan-300 mb-6 text-sm transition-colors group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          <span className="ml-2">Retour</span>
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold">
          Modifier <span className="text-cyan-400">{form.name}</span>
        </h1>
      </section>

      {/* Form */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
          
          {error && <div className="bg-red-600/20 border border-red-500/30 text-red-400 p-4 rounded-lg text-sm">{error}</div>}

          {/* INFO DE BASE */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-bold">📋 Infos de base</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Nom *</label>
                <input type="text" placeholder="Ex: Warner Music Group" value={form.name}
                  onChange={(e) => { const name = e.target.value; setForm(prev => prev ? { ...prev, name, slug: generateSlug(name) } : null); }}
                  required className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Slug (auto)</label>
                <input type="text" value={form.slug} readOnly className="w-full bg-white/5 border border-white/10 text-white/50 px-4 py-2 rounded-lg text-sm cursor-not-allowed" />
              </div>

              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Catégorie *</label>
                <input type="text" placeholder="Ex: Maison de disques" value={form.category}
                  onChange={(e) => setForm(prev => prev ? { ...prev, category: e.target.value } : null)}
                  required className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Pays</label>
                <input type="text" placeholder="France" value={form.country}
                  onChange={(e) => setForm(prev => prev ? { ...prev, country: e.target.value } : null)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Ville</label>
                <input type="text" placeholder="Paris" value={form.city}
                  onChange={(e) => setForm(prev => prev ? { ...prev, city: e.target.value } : null)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Année de création</label>
                <input type="number" placeholder="2020" value={form.founded_year || ''}
                  onChange={(e) => setForm(prev => prev ? { ...prev, founded_year: e.target.value ? parseInt(e.target.value) : null } : null)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-white/40 font-bold uppercase mb-2">Nombre d'employés</label>
                <input type="number" placeholder="50" value={form.employees_count || ''}
                  onChange={(e) => setForm(prev => prev ? { ...prev, employees_count: e.target.value ? parseInt(e.target.value) : null } : null)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                />
              </div>
            </div>
          </div>

          {/* DESCRIPTIONS */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-bold">📝 Descriptions</h2>
            
            <div>
              <label className="block text-xs text-white/40 font-bold uppercase mb-2">Description courte *</label>
              <textarea placeholder="Résumé en 1-2 phrases..." value={form.description}
                onChange={(e) => setForm(prev => prev ? { ...prev, description: e.target.value } : null)}
                required rows={3} className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-white/40 font-bold uppercase mb-2">Description longue</label>
              <textarea placeholder="Description complète pour la page détail..." value={form.long_description}
                onChange={(e) => setForm(prev => prev ? { ...prev, long_description: e.target.value } : null)}
                rows={5} className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm resize-none"
              />
            </div>
          </div>

          {/* IMAGES */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-6">
            <h2 className="text-lg font-bold">🖼️ Images</h2>
            
            {['logo', 'banner_image', 'featured_image'].map((field) => (
              <div key={field}>
                <label className="block text-xs text-white/40 font-bold uppercase mb-3 capitalize">{field.replace('_', ' ')}</label>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <input type="file" accept="image/*" onChange={(e) => handleImageFile(field, e)}
                    className="bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg text-sm file:text-cyan-400 file:font-semibold"
                  />
                  <input type="url" placeholder="Ou URL..." value={form[field as keyof Collaboration] as string}
                    onChange={(e) => handleImageUrl(field, e.target.value)}
                    className="bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                  />
                </div>
                {imagePreviews[field] && (
                  <div className="w-full h-24 bg-white/5 rounded-lg overflow-hidden">
                    <img src={imagePreviews[field]} alt={field} className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* RÉSEAUX SOCIAUX */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-bold">🔗 Réseaux sociaux</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { field: 'website', label: 'Site web', icon: '🌐', type: 'url' },
                { field: 'email', label: 'Email', icon: '✉️', type: 'email' },
                { field: 'phone', label: 'Telephone', icon: '☎️', type: 'tel' },
                { field: 'instagram_url', label: 'Instagram', icon: '📷', type: 'url' },
                { field: 'facebook_url', label: 'Facebook', icon: 'f', type: 'url' },
                { field: 'youtube_url', label: 'YouTube', icon: '▶️', type: 'url' },
                { field: 'twitter_url', label: 'Twitter', icon: '𝕏', type: 'url' },
                { field: 'tiktok_url', label: 'TikTok', icon: '🎵', type: 'url' },
                { field: 'linkedin_url', label: 'LinkedIn', icon: '💼', type: 'url' },
                { field: 'spotify_url', label: 'Spotify', icon: '🎧', type: 'url' },
                { field: 'soundcloud_url', label: 'SoundCloud', icon: '☁️', type: 'url' },
              ].map(({ field, label, icon, type }) => (
                <div key={field}>
                  <label className="block text-xs text-white/40 font-bold uppercase mb-2">{icon} {label}</label>
                  <input type={type} placeholder={type === 'tel' ? '+33 6 12 34 56 78' : type === 'email' ? 'contact@example.com' : 'https://...'}
                    value={form[field as keyof Collaboration] as string}
                    onChange={(e) => setForm(prev => prev ? { ...prev, [field]: e.target.value } : null)}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* CONTENU MÉDIA */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-bold">🎬 Contenu média</h2>
            
            <div>
              <label className="block text-xs text-white/40 font-bold uppercase mb-2">🎥 Vidéo YouTube (URL embed)</label>
              <input type="url" placeholder="https://www.youtube.com/embed/..." value={form.video_url}
                onChange={(e) => setForm(prev => prev ? { ...prev, video_url: e.target.value } : null)}
                className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-white/40 font-bold uppercase mb-2">🎵 Spotify Playlist URI</label>
              <input type="text" placeholder="spotify:playlist:..." value={form.spotify_playlist_uri}
                onChange={(e) => setForm(prev => prev ? { ...prev, spotify_playlist_uri: e.target.value } : null)}
                className="w-full bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg placeholder:text-white/30 focus:outline-none focus:border-cyan-500/50 text-sm"
              />
            </div>
          </div>

          {/* STATUT */}
          <div className="flex items-center gap-3">
            <input type="checkbox" checked={form.is_active}
              onChange={(e) => setForm(prev => prev ? { ...prev, is_active: e.target.checked } : null)}
              className="w-4 h-4 rounded cursor-pointer"
            />
            <label className="text-sm text-white/80 cursor-pointer">Actif</label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-6 border-t border-white/10">
            <Link href="/admin/collaborations" className="flex-1 text-center bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors">
              Annuler
            </Link>
            <button type="submit" disabled={saving}
              className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold text-sm transition-all"
            >
              {saving ? '⏳ Sauvegarde...' : '✓ Modifier'}
            </button>
          </div>
        </form>
      </section>

    </main>
  );
}