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
  FaApple,
  FaSoundcloud,
  FaBandcamp,
  FaGlobe,
  FaSnapchat,
  FaLinkedin,
} from 'react-icons/fa';

type SocialLink = {
  id: string;
  platform: string;
  url: string;
};

type Artist = {
  id: string;
  name: string;
  slug: string;
  bio: string;
  profession: string;
  image: string;
  country: string;
  status: string;
  spotify_embed_uri?: string;
  video_url?: string;
  artist_social_links?: SocialLink[];
};

const PLATFORM_INFO = {
  spotify: { icon: FaSpotify, color: 'text-green-500', label: 'Spotify' },
  youtube: { icon: FaYoutube, color: 'text-red-500', label: 'YouTube (Chaîne)' },
  youtube_video: { icon: FaYoutube, color: 'text-red-500', label: 'YouTube (Vidéo)' },
  instagram: { icon: FaInstagram, color: 'text-pink-500', label: 'Instagram' },
  facebook: { icon: FaFacebook, color: 'text-blue-500', label: 'Facebook' },
  twitter: { icon: FaTwitter, color: 'text-cyan-400', label: 'Twitter/X' },
  tiktok: { icon: FaTiktok, color: 'text-white', label: 'TikTok' },
  soundcloud: { icon: FaSoundcloud, color: 'text-orange-500', label: 'SoundCloud' },
  bandcamp: { icon: FaBandcamp, color: 'text-cyan-400', label: 'Bandcamp' },
  snapchat: { icon: FaSnapchat, color: 'text-yellow-400', label: 'Snapchat' },
  applemusic: { icon: FaApple, color: 'text-pink-600', label: 'Apple Music' },
  website: { icon: FaGlobe, color: 'text-cyan-400', label: 'Site Web' },
  linkedin: { icon: FaLinkedin, color: 'text-blue-600', label: 'LinkedIn' },
};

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

export default function ArtistDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchArtist();
  }, [slug]);

  const fetchArtist = async () => {
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from('artists')
        .select('*, artist_social_links(*)')
        .eq('slug', slug)
        .eq('status', 'published')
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
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors duration-300 flex items-center justify-center" style={{ aspectRatio: '1' }}>
                <img
                  src={artist.image}
                  alt={artist.name}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {/* Localisation */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
              <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Localisation</p>
              <p className="text-lg text-white/80">🌍 {artist.country || 'Non spécifié'}</p>
            </div>

            {/* Social Links */}
            {artist.artist_social_links && artist.artist_social_links.length > 0 && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors duration-300">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-4">🔗 Réseaux Sociaux</p>
                <div className="space-y-3">
                  {artist.artist_social_links.map(link => {
                    const platform = link.platform as keyof typeof PLATFORM_INFO;
                    const info = PLATFORM_INFO[platform];
                    if (!info) return null;
                    const Icon = info.icon;
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-3 text-white/80 hover:${info.color} transition-colors`}
                      >
                        <Icon size={20} />
                        <span>{info.label}</span>
                      </a>
                    );
                  })}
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
              <p className="text-cyan-400 text-lg font-semibold">
                {artist.profession || 'Professionnel de la musique'}
              </p>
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
                  <FaSpotify size={28} className="text-green-500" />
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
                  <FaYoutube size={28} className="text-red-500" />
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