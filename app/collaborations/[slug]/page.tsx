'use client';

import { useState, useEffect } from 'react';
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
  view_count: number;
  is_active: boolean;
};

export default function CollaborationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const [slug, setSlug] = useState('');
  const [collaboration, setCollaboration] = useState<Collaboration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const supabase = createClient();

  useEffect(() => {
    params.then(p => setSlug(p.slug));
  }, [params]);

  useEffect(() => {
    if (!slug) return;

    const fetch = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('collaborations')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .single();

        if (fetchError) throw fetchError;
        if (!data) throw new Error('Collaboration non trouvee');

        setCollaboration(data);

        // Increment view count
        await supabase
          .from('collaborations')
          .update({ view_count: (data.view_count || 0) + 1 })
          .eq('id', data.id);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [slug]);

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

  if (error || !collaboration) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'Collaboration non trouvee'}</p>
          <Link href="/collaborations" className="text-cyan-400 hover:text-cyan-300 text-sm">
            ← Retour aux collaborations
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Banner */}
      {collaboration.banner_image && (
        <section className="relative w-full h-80 md:h-96 overflow-hidden">
          <img
            src={collaboration.banner_image}
            alt={collaboration.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
        </section>
      )}

      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-12 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <Link href="/collaborations" className="inline-flex items-center text-cyan-400 hover:text-cyan-300 mb-6 text-sm transition-colors group">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour</span>
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Logo */}
            {collaboration.logo && (
              <div className="flex-shrink-0">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-lg flex items-center justify-center overflow-hidden">
                  <img src={collaboration.logo} alt={collaboration.name} className="w-full h-full object-contain p-2" />
                </div>
              </div>
            )}

            {/* Info */}
            <div className="flex-grow">
              <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">{collaboration.category}</p>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{collaboration.name}</h1>
              <p className="text-lg text-white/80 mb-4">{collaboration.description}</p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-6 text-sm">
                {collaboration.country && (
                  <div>
                    <p className="text-white/40 text-xs uppercase mb-1">Localisation</p>
                    <p className="text-white">{collaboration.city ? `${collaboration.city}, ${collaboration.country}` : collaboration.country}</p>
                  </div>
                )}
                {collaboration.founded_year && (
                  <div>
                    <p className="text-white/40 text-xs uppercase mb-1">Fondee</p>
                    <p className="text-white">{collaboration.founded_year}</p>
                  </div>
                )}
                {collaboration.employees_count && (
                  <div>
                    <p className="text-white/40 text-xs uppercase mb-1">Employes</p>
                    <p className="text-white">{collaboration.employees_count}+</p>
                  </div>
                )}
                <div>
                  <p className="text-white/40 text-xs uppercase mb-1">Vues</p>
                  <p className="text-white">{collaboration.view_count}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Description */}
            {collaboration.long_description && (
              <div>
                <h2 className="text-2xl font-bold mb-4">A propos</h2>
                <p className="text-white/80 leading-relaxed whitespace-pre-wrap">{collaboration.long_description}</p>
              </div>
            )}

            {/* Featured Image */}
            {collaboration.featured_image && (
              <div>
                <img src={collaboration.featured_image} alt={collaboration.name} className="w-full h-96 object-cover rounded-lg" />
              </div>
            )}

            {/* Video */}
            {collaboration.video_url && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Video</h2>
                <iframe
                  src={collaboration.video_url}
                  title={collaboration.name}
                  className="w-full h-96 rounded-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            )}

            {/* Spotify */}
            {collaboration.spotify_playlist_uri && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Playlist Spotify</h2>
                <a
                  href={`https://open.spotify.com/${collaboration.spotify_playlist_uri.replace(':', '/')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                >
                  🎵 Ecouter sur Spotify
                </a>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            
            {/* Infos */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
              <h3 className="font-bold text-lg">Infos</h3>
              
              <div>
                <p className="text-white/40 text-xs uppercase mb-1">Localisation</p>
                {collaboration.city && <p className="text-white/80">{collaboration.city}</p>}
                {collaboration.country && <p className="text-white/80">{collaboration.country}</p>}
              </div>

              <div>
                <p className="text-white/40 text-xs uppercase mb-1">Annee creation</p>
                <p className="text-white/80">{collaboration.founded_year || '-'}</p>
              </div>

              <div>
                <p className="text-white/40 text-xs uppercase mb-1">Employes</p>
                <p className="text-white/80">{collaboration.employees_count ? `${collaboration.employees_count}+` : '-'}</p>
              </div>

              <div>
                <p className="text-white/40 text-xs uppercase mb-1">Visites</p>
                <p className="text-white/80">{collaboration.view_count}</p>
              </div>
            </div>

            {/* Reseaux Sociaux */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-4">
              <h3 className="font-bold text-lg">Reseaux Sociaux</h3>
              <div className="space-y-2 text-sm">
                {collaboration.website && (
                  <a href={collaboration.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    🌐 Site web
                  </a>
                )}
                {collaboration.email && (
                  <a href={`mailto:${collaboration.email}`} className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    ✉️ Email
                  </a>
                )}
                {collaboration.phone && (
                  <a href={`tel:${collaboration.phone}`} className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    ☎️ Telephone
                  </a>
                )}
                {collaboration.instagram_url && (
                  <a href={collaboration.instagram_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    📷 Instagram
                  </a>
                )}
                {collaboration.facebook_url && (
                  <a href={collaboration.facebook_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    f Facebook
                  </a>
                )}
                {collaboration.youtube_url && (
                  <a href={collaboration.youtube_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    ▶️ YouTube
                  </a>
                )}
                {collaboration.twitter_url && (
                  <a href={collaboration.twitter_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    𝕏 Twitter
                  </a>
                )}
                {collaboration.tiktok_url && (
                  <a href={collaboration.tiktok_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    🎵 TikTok
                  </a>
                )}
                {collaboration.linkedin_url && (
                  <a href={collaboration.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    💼 LinkedIn
                  </a>
                )}
                {collaboration.spotify_url && (
                  <a href={collaboration.spotify_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    🎧 Spotify
                  </a>
                )}
                {collaboration.soundcloud_url && (
                  <a href={collaboration.soundcloud_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-cyan-400 transition-colors">
                    ☁️ SoundCloud
                  </a>
                )}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-6 text-center space-y-4">
              <h3 className="font-bold">Interessee par une collaboration ?</h3>
              <p className="text-white/60 text-sm">Contactez-nous pour discuter de vos projets</p>
              <Link
                href="/contact"
                className="block px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition-colors text-center text-sm"
              >
                Nous contacter
              </Link>
            </div>
          </div>

        </div>
      </section>

    </main>
  );
}