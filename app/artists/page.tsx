'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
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

export default function ArtistsPage() {
  const supabase = createClient();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtists();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredArtists(artists);
    } else {
      setFilteredArtists(artists.filter(a => a.profession === selectedCategory));
    }
  }, [selectedCategory, artists]);

  const fetchArtists = async () => {
    try {
      const { data } = await supabase
        .from('artists')
        .select('*, artist_social_links(*)')
        .eq('status', 'published')
        .order('name');
      setArtists(data || []);
      setFilteredArtists(data || []);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const professions = [...new Set(artists.map(a => a.profession).filter(Boolean))];

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Artistes
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Nos<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              artistes
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            Découvrez les talents de Big Factory
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      <div className="container mx-auto px-6 max-w-6xl">

        {/* FILTERS - AÉRÉS */}
        {professions.length > 0 && (
          <div className="mb-16 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-medium mb-6 uppercase tracking-wider">Professions</p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                  selectedCategory === 'all'
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                    : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
                }`}
              >
                Tous les artistes
              </button>
              {professions.map(prof => (
                <button
                  key={prof}
                  onClick={() => setSelectedCategory(prof!)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                    selectedCategory === prof
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                      : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {prof}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/40 text-lg">Chargement des artistes...</p>
          </div>
        ) : filteredArtists.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-white/40 text-lg">Aucun artiste pour le moment</p>
          </div>
        ) : (
          <>
            {/* ARTISTES EN GRID AÉRÉ */}
            <div className="space-y-8 mb-20">
              {filteredArtists.map((artist) => (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.slug}`}
                  className="group block"
                >
                  <article className="flex flex-col md:flex-row gap-8 p-8 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 hover:border-cyan-500/30">
                    
                    {/* IMAGE - À GAUCHE SUR DESKTOP */}
                    {artist.image && (
                      <div className="flex-shrink-0 w-full md:w-80 h-48 md:h-64 relative rounded-lg overflow-hidden border border-white/10 flex items-center justify-center bg-white/5">
                        <img
                          src={artist.image}
                          alt={artist.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}

                    {/* CONTENU - À DROITE SUR DESKTOP */}
                    <div className={`flex flex-col justify-between ${artist.image ? 'md:flex-1' : 'w-full'}`}>
                      
                      {/* METADATA */}
                      <div className="mb-4 flex flex-wrap items-center gap-3">
                        {artist.profession && (
                          <span className="inline-block bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full">
                            {artist.profession}
                          </span>
                        )}
                      </div>

                      {/* TITRE ET LOCALISATION */}
                      <div className="mb-4">
                        <div className="flex flex-col md:flex-row md:items-baseline md:gap-3 mb-2">
                          <h2 className="text-2xl md:text-3xl font-bold group-hover:text-cyan-400 transition-colors duration-300 leading-snug">
                            {artist.name}
                          </h2>
                          {artist.country && (
                            <span className="text-white/40 text-xs font-light">
                              📍 {artist.country}
                            </span>
                          )}
                        </div>
                      </div>
                      {artist.bio && (
                        <p className="text-white/60 text-base leading-relaxed mb-6 line-clamp-3">
                          {artist.bio}
                        </p>
                      )}

                      {/* SOCIAL LINKS */}
                      {artist.artist_social_links && artist.artist_social_links.length > 0 && (
                        <div className="flex gap-3 flex-wrap mb-6">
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
                                className={`${info.color} hover:scale-125 transition-transform`}
                                title={info.label}
                                onClick={e => e.stopPropagation()}
                              >
                                <Icon size={20} />
                              </a>
                            );
                          })}
                        </div>
                      )}

                      {/* CTA */}
                      <div>
                        <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                          Voir le profil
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