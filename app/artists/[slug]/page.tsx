'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  FaSpotify,
  FaYoutube,
  FaInstagram,
  FaTwitter,
  FaTiktok,
  FaFacebook,
} from 'react-icons/fa';

type Artist = {
  id: string;
  name: string;
  slug: string;
  bio: string;
  image: string;
  country: string;
  status: string;
  spotify_url?: string;
  youtube_url?: string;
  instagram_url?: string;
  facebook_url?: string;
  twitter_url?: string;
  tiktok_url?: string;
  spotify_embed_uri?: string;
  video_url?: string;
};

export default function ArtistDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Convertir n'importe quelle URL YouTube en embed
  const getYouTubeEmbedURL = (url: string) => {
    try {
      const urlObj = new URL(url);
      let videoId = '';
      if (urlObj.hostname.includes('youtube.com')) {
        videoId = urlObj.searchParams.get('v') || '';
      } else if (urlObj.hostname.includes('youtu.be')) {
        videoId = urlObj.pathname.slice(1);
      }
      return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
    } catch {
      return url;
    }
  };

  useEffect(() => {
    fetchArtist();
  }, [slug]);

  const fetchArtist = async () => {
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from('artists')
        .select('*')
        .eq('slug', slug)
        .single();

      if (err) throw err;
      if (!data) throw new Error('Artiste non trouvé');

      setArtist(data);
    } catch (e: any) {
      setError(e.message || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Chargement de l'artiste...</p>
        </div>
      </main>
    );
  }

  if (error || !artist) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">❌ {error || 'Artiste non trouvé'}</p>
          <Link href="/artists" className="text-cyan-400 hover:text-cyan-300">
            ← Retour à la liste
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <section className="container mx-auto px-6 py-12">
        <Link
          href="/artists"
          className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-8 transition-colors group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          <span className="ml-2">Retour à la liste</span>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Sidebar Left */}
          <div className="md:col-span-1 space-y-6">
            
            {/* Image */}
            {artist.image && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors duration-300">
                <img
                  src={artist.image}
                  alt={artist.name}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            {/* Localisation */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
              <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Localisation</p>
              <p className="text-lg text-white/80">🌍 {artist.country || 'Non spécifié'}</p>
            </div>

            {/* Social Links */}
            {(artist.spotify_url || artist.youtube_url || artist.instagram_url || artist.twitter_url || artist.tiktok_url || artist.facebook_url) && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-4">🔗 Réseaux Sociaux</p>
                <div className="space-y-3">
                  {artist.spotify_url && (
                    <a
                      href={artist.spotify_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-cyan-400 transition-colors"
                    >
                      <FaSpotify size={20} />
                      <span>Spotify</span>
                    </a>
                  )}
                  {artist.youtube_url && (
                    <a
                      href={artist.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-red-400 transition-colors"
                    >
                      <FaYoutube size={20} />
                      <span>YouTube</span>
                    </a>
                  )}
                  {artist.instagram_url && (
                    <a
                      href={artist.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-pink-400 transition-colors"
                    >
                      <FaInstagram size={20} />
                      <span>Instagram</span>
                    </a>
                  )}
                  {artist.facebook_url && (
                    <a
                      href={artist.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-blue-400 transition-colors"
                    >
                      <FaFacebook size={20} />
                      <span>Facebook</span>
                    </a>
                  )}
                  {artist.twitter_url && (
                    <a
                      href={artist.twitter_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-cyan-300 transition-colors"
                    >
                      <FaTwitter size={20} />
                      <span>Twitter/X</span>
                    </a>
                  )}
                  {artist.tiktok_url && (
                    <a
                      href={artist.tiktok_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                    >
                      <FaTiktok size={20} />
                      <span>TikTok</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-xl p-6 hover:border-cyan-500/50 transition-colors duration-300">
              <h3 className="text-xl font-bold mb-3 text-white">Envie de collaborer ?</h3>
              <p className="text-white/80 text-sm mb-4">
                Contactez-nous pour discuter d'une collaboration avec {artist.name}
              </p>
              <Link
                href="/contact"
                className="inline-block w-full text-center bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg font-bold transition-colors duration-300"
              >
                Prendre contact →
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            
            {/* Titre */}
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-2">
                {artist.name}
              </h1>
              <p className="text-white/60">Professionnel de la musique</p>
            </div>

            {/* Bio */}
            {artist.bio && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-2xl font-bold mb-4 text-white">À propos</h2>
                <p className="text-white/80 leading-relaxed whitespace-pre-wrap">
                  {artist.bio}
                </p>
              </div>
            )}

            {/* Spotify Embed */}
            {artist.spotify_embed_uri && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                  <FaSpotify size={28} />
                  Écouter sur Spotify
                </h2>
                <iframe
                  src={`https://open.spotify.com/embed/${artist.spotify_embed_uri.split(':')[1]}/${artist.spotify_embed_uri.split(':')[2]}`}
                  width="100%"
                  height="380"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  className="rounded-lg"
                ></iframe>
              </div>
            )}

            {/* YouTube Embed */}
            {artist.video_url && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-white/20 transition-colors duration-300">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                  <FaYoutube size={28} />
                  Regarder sur YouTube
                </h2>
                <div className="aspect-video rounded-lg overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    src={getYouTubeEmbedURL(artist.video_url)}
                    title={`${artist.name} sur YouTube`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>
    </main>
  );
}