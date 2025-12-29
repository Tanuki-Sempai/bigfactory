"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAdmin } from "@/lib/hooks/useAdmin";
import Link from "next/link";
import {
  FaSpotify,
  FaYoutube,
  FaInstagram,
  FaTwitter,
  FaTiktok,
  FaFacebook,
} from "react-icons/fa";

type Artist = {
  id: string;
  name: string;
  bio: string;
  image: string;
  country: string;
  status: string;
  slug: string;
  spotify_url?: string;
  facebook_url?: string;
  video_url?: string;
  youtube_channel_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  tiktok_url?: string;
  spotify_embed_uri?: string;
};

export default function AdminArtistsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [artists, setArtists] = useState<Artist[]>([]);
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push("/dashboard");
      return;
    }
    if (isAdmin) fetchArtists();
  }, [isAdmin, adminLoading]);

  useEffect(() => {
    applyFilters();
  }, [artists, statusFilter, searchTerm]);

  const fetchArtists = async () => {
    setLoading(true);
    const { data } = await supabase.from("artists").select("*").order("name");
    setArtists(data || []);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...artists];

    if (statusFilter !== "all") {
      filtered = filtered.filter((a) => a.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (a) =>
          a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.bio?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredArtists(filtered);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const { error } = await supabase
      .from("artists")
      .update({ status: newStatus })
      .eq("id", id);

    if (!error) {
      fetchArtists();
      if (selectedArtist?.id === id) {
        setSelectedArtist({ ...selectedArtist, status: newStatus });
      }
    }
  };

  const deleteArtist = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet artiste ?")) return;
    await supabase.from("artists").delete().eq("id", id);
    setSelectedArtist(null);
    fetchArtists();
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Vérification des permissions...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Gestion des
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              artistes
            </span>
          </h1>

          <p className="text-xl text-white/60 mb-8">
            {filteredArtists.length} artiste
            {filteredArtists.length > 1 ? "s" : ""}
          </p>

          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/admin"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          <div className="mb-12 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">
              Filtres
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Recherche
                </label>
                <input
                  type="text"
                  placeholder="Nom, pays, bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Statut
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
              </div>

              <div className="flex items-end">
                <Link
                  href="/admin/artists/new"
                  className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-cyan-500/25 text-center"
                >
                  + Nouvel artiste
                </Link>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-24">
              <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/60">Chargement des artistes...</p>
            </div>
          ) : filteredArtists.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-16 text-center hover:border-white/20 transition-colors duration-300">
              <p className="text-white/60 text-lg">🎭 Aucun artiste trouvé</p>
            </div>
          ) : (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-white/20 transition-colors duration-300">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">
                      Artiste
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">
                      Pays
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">
                      Réseaux
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredArtists.map((artist) => (
                    <tr key={artist.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold">🎤 {artist.name}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/80">
                        🌍 {artist.country}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2">
                          {artist.spotify_url && (
                            <a
                              href={artist.spotify_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-500 hover:text-green-400 hover:scale-110 transition-transform"
                              title="Spotify"
                            >
                              <FaSpotify size={20} />
                            </a>
                          )}
                          {(artist.video_url || artist.youtube_channel_url) && (
                            <a
                              href={artist.video_url || artist.youtube_channel_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-red-500 hover:text-red-400 hover:scale-110 transition-transform"
                              title="YouTube"
                            >
                              <FaYoutube size={20} />
                            </a>
                          )}
                          {artist.instagram_url && (
                            <a
                              href={artist.instagram_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-pink-500 hover:text-pink-400 hover:scale-110 transition-transform"
                              title="Instagram"
                            >
                              <FaInstagram size={20} />
                            </a>
                          )}
                          {artist.facebook_url && (
                            <a
                              href={artist.facebook_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-400 hover:scale-110 transition-transform"
                              title="Facebook"
                            >
                              <FaFacebook size={20} />
                            </a>
                          )}
                          {artist.twitter_url && (
                            <a
                              href={artist.twitter_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white hover:text-gray-300 hover:scale-110 transition-transform"
                              title="Twitter/X"
                            >
                              <FaTwitter size={20} />
                            </a>
                          )}
                          {artist.tiktok_url && (
                            <a
                              href={artist.tiktok_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white hover:text-gray-300 hover:scale-110 transition-transform"
                              title="TikTok"
                            >
                              <FaTiktok size={20} />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(artist.id, artist.status)}
                          className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                            artist.status === "active"
                              ? "bg-green-600/20 border-green-500/30 text-green-400 hover:bg-green-600/30"
                              : "bg-gray-600/20 border-gray-500/30 text-gray-400 hover:bg-gray-600/30"
                          }`}
                        >
                          {artist.status === "active" ? "✓ Actif" : "Inactif"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedArtist(artist)}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                        >
                          Voir
                        </button>
                        <Link
                          href={`/admin/artists/${artist.id}/edit`}
                          className="text-blue-400 hover:text-blue-300 transition-colors text-sm font-semibold"
                        >
                          Modifier
                        </Link>
                        <button
                          onClick={() => deleteArtist(artist.id)}
                          className="text-red-400 hover:text-red-300 transition-colors text-sm font-semibold"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {selectedArtist && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedArtist(null)}
          />
          <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
            <div className="sticky top-20 bg-black border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="text-cyan-400">🎤</span>
                {selectedArtist.name}
              </h2>
              <button
                onClick={() => setSelectedArtist(null)}
                className="text-white/60 hover:text-white text-2xl transition-colors hover:bg-white/10 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 pb-12">
              {selectedArtist.image && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden">
                  <img
                    src={selectedArtist.image}
                    alt={selectedArtist.name}
                    className="w-full h-48 object-cover"
                  />
                </div>
              )}

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">
                  ℹ️ Détails
                </p>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-xs text-white/50 font-bold">Nom</p>
                    <p className="text-white/80">{selectedArtist.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 font-bold">Pays</p>
                    <p className="text-white/80">🌍 {selectedArtist.country}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 font-bold">Slug</p>
                    <p className="text-white/80 font-mono">{selectedArtist.slug}</p>
                  </div>
                </div>
              </div>

              {selectedArtist.bio && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">
                    📝 Bio
                  </p>
                  <p className="text-sm text-white/80">{selectedArtist.bio}</p>
                </div>
              )}

              {(selectedArtist.video_url || selectedArtist.youtube_channel_url) && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">
                    📹 YouTube
                  </p>
                  <div className="space-y-2 text-sm">
                    {selectedArtist.video_url && (
                      <div>
                        <p className="text-xs text-white/50 font-bold">Vidéo (embed)</p>
                        <a
                          href={selectedArtist.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 break-all"
                        >
                          {selectedArtist.video_url}
                        </a>
                      </div>
                    )}
                    {selectedArtist.youtube_channel_url && (
                      <div>
                        <p className="text-xs text-white/50 font-bold">Chaîne (lien)</p>
                        <a
                          href={selectedArtist.youtube_channel_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 break-all"
                        >
                          {selectedArtist.youtube_channel_url}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Link
                  href={`/admin/artists/${selectedArtist.id}/edit`}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-blue-500/25 block text-center"
                >
                  ✏️ Modifier cet artiste
                </Link>

                <button
                  onClick={() => deleteArtist(selectedArtist.id)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/25"
                >
                  🗑️ Supprimer cet artiste
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}