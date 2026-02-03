'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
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
  bio: string;
  image: string;
  country: string;
  status: string;
  slug: string;
  artist_social_links?: SocialLink[];
};

const PLATFORM_INFO = {
  spotify: { icon: FaSpotify, color: 'text-green-500' },
  youtube: { icon: FaYoutube, color: 'text-red-500' },
  youtube_video: { icon: FaYoutube, color: 'text-red-500' },
  instagram: { icon: FaInstagram, color: 'text-pink-500' },
  facebook: { icon: FaFacebook, color: 'text-blue-500' },
  twitter: { icon: FaTwitter, color: 'text-cyan-400' },
  tiktok: { icon: FaTiktok, color: 'text-white' },
  soundcloud: { icon: FaSoundcloud, color: 'text-orange-500' },
  bandcamp: { icon: FaBandcamp, color: 'text-cyan-400' },
  snapchat: { icon: FaSnapchat, color: 'text-yellow-400' },
  applemusic: { icon: FaApple, color: 'text-pink-600' },
  website: { icon: FaGlobe, color: 'text-cyan-400' },
  linkedin: { icon: FaLinkedin, color: 'text-blue-600' },
};

export default function AdminArtistsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [artists, setArtists] = useState<Artist[]>([]);
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }
    if (isAdmin) fetchArtists();
  }, [isAdmin, adminLoading]);

  useEffect(() => {
    applyFilters();
  }, [artists, status, search]);

  const fetchArtists = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('artists')
      .select('*, artist_social_links(*)')
      .order('name');
    setArtists(data || []);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...artists];

    if (status !== 'all') {
      filtered = filtered.filter((a) => a.status === status);
    }

    if (search) {
      filtered = filtered.filter(
        (a) =>
          a.name.toLowerCase().includes(search.toLowerCase()) ||
          a.country?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredArtists(filtered);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('artists')
      .update({ status: newStatus })
      .eq('id', id);
    if (!error) {
      fetchArtists();
    }
  };

  const deleteArtist = async (id: string, name: string) => {
    if (!confirm(`Supprimer "${name}" ?`)) return;
    const { error } = await supabase
      .from('artists')
      .delete()
      .eq('id', id);
    if (!error) {
      fetchArtists();
    }
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Chargement...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-16 md:py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-xs md:text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-3 py-2 md:px-4 md:py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              artistes
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-8">
            {filteredArtists.length} artiste{filteredArtists.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Toolbar */}
          <div className="mb-12 pb-8 border-b border-white/10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 md:gap-6 mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">Artistes</h2>
              <Link
                href="/admin/artists/new"
                className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 py-2.5 rounded-lg font-semibold transition-all text-sm md:text-base"
              >
                + Nouvel artiste
              </Link>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Nom, pays..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Statut</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Tous</option>
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                </select>
              </div>
            </div>
          </div>

          {/* Content - Desktop Table / Mobile Cards */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="inline-flex flex-col items-center">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white/60 text-sm">Chargement des artistes...</p>
              </div>
            </div>
          ) : filteredArtists.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg mb-6">Aucun artiste trouvé</p>
              <Link
                href="/admin/artists/new"
                className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 md:px-8 py-3 rounded-lg font-semibold transition-all"
              >
                Créer le premier artiste
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Artiste</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Pays</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Réseaux</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredArtists.map(artist => (
                      <tr key={artist.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-14 h-14 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                              {artist.image && (
                                <img
                                  src={artist.image}
                                  alt={artist.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">{artist.name}</p>
                              <p className="text-xs text-white/40 truncate">{artist.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {artist.country || <span className="text-white/40">—</span>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2 flex-wrap">
                            {artist.artist_social_links?.slice(0, 3).map(link => {
                              const platform = link.platform as keyof typeof PLATFORM_INFO;
                              const info = PLATFORM_INFO[platform];
                              if (!info) return null;
                              const Icon = info.icon;
                              return (
                                <Icon key={link.id} className={`${info.color} text-base`} />
                              );
                            })}
                            {(artist.artist_social_links?.length || 0) > 3 && (
                              <span className="text-xs text-white/50">+{(artist.artist_social_links?.length || 0) - 3}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleStatus(artist.id, artist.status)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              artist.status === 'published'
                                ? 'bg-green-600/20 border-green-500/30 text-green-400 hover:border-green-500/50'
                                : 'bg-white/10 border-white/20 text-white/60 hover:border-white/30'
                            }`}
                          >
                            {artist.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-3">
                            <a
                              href={`/artists/${artist.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white/60 hover:text-white transition-colors text-sm font-semibold"
                            >
                              👁️
                            </a>
                            <Link
                              href={`/admin/artists/${artist.id}/edit`}
                              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                            >
                              ✏️
                            </Link>
                            <button
                              onClick={() => deleteArtist(artist.id, artist.name)}
                              className="text-red-400 hover:text-red-300 transition-colors text-sm font-semibold"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredArtists.map(artist => (
                  <div key={artist.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors">
                    <div className="flex gap-4 mb-3">
                      {artist.image && (
                        <div className="relative w-16 h-16 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={artist.image}
                            alt={artist.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white truncate text-sm">{artist.name}</p>
                        <p className="text-xs text-white/40 truncate mb-2">{artist.country || 'N/A'}</p>
                        <div className="flex gap-2">
                          {artist.artist_social_links?.slice(0, 4).map(link => {
                            const platform = link.platform as keyof typeof PLATFORM_INFO;
                            const info = PLATFORM_INFO[platform];
                            if (!info) return null;
                            const Icon = info.icon;
                            return (
                              <Icon key={link.id} className={`${info.color} text-sm`} />
                            );
                          })}
                          {(artist.artist_social_links?.length || 0) > 4 && (
                            <span className="text-xs text-white/50">+{(artist.artist_social_links?.length || 0) - 4}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                      <span 
                        onClick={() => toggleStatus(artist.id, artist.status)}
                        className={`text-xs font-bold px-2 py-1 rounded cursor-pointer transition-all border ${
                          artist.status === 'published'
                            ? 'bg-green-600/20 border-green-500/30 text-green-400'
                            : 'bg-white/10 border-white/20 text-white/60'
                        }`}
                      >
                        {artist.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                      </span>
                      <div className="flex gap-3">
                        <a
                          href={`/artists/${artist.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white/60 hover:text-white transition-colors text-sm"
                        >
                          👁️
                        </a>
                        <Link
                          href={`/admin/artists/${artist.id}/edit`}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
                        >
                          ✏️
                        </Link>
                        <button
                          onClick={() => deleteArtist(artist.id, artist.name)}
                          className="text-red-400 hover:text-red-300 transition-colors text-sm"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

    </main>
  );
}