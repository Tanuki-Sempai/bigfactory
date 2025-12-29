'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import {
  FaSpotify,
  FaYoutube,
  FaInstagram,
  FaTwitter,
  FaTiktok,
} from "react-icons/fa";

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
  twitter_url?: string;
  tiktok_url?: string;
};

export default function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const artistsPerPage = 9;

  const [sortOption, setSortOption] = useState<"default" | "name" | "country">(
    "default"
  );

  useEffect(() => {
    fetchArtists();
  }, []);

  useEffect(() => {
    applySearchAndSort();
  }, [artists, searchTerm, sortOption]);

  const fetchArtists = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("artists")
      .select("*")
      .eq("status", "active");
    setArtists(data || []);
    setLoading(false);
  };

  const applySearchAndSort = () => {
    let filtered = artists.filter(
      (artist) =>
        artist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artist.country?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortOption === "name") {
      filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === "country") {
      filtered = filtered.sort((a, b) =>
        (a.country || "").localeCompare(b.country || "")
      );
    }

    setFilteredArtists(filtered);
    setCurrentPage(1);
  };

  const indexOfLast = currentPage * artistsPerPage;
  const indexOfFirst = indexOfLast - artistsPerPage;
  const currentArtists = filteredArtists.slice(indexOfFirst, indexOfLast);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Notre Communauté
            </span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Découvrez nos
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              artistes
            </span>
          </h1>

          <p className="text-xl text-white/60 mb-8">
            {filteredArtists.length} artiste
            {filteredArtists.length > 1 ? "s" : ""} en vitrine
          </p>

          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Search & Sort */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4 mb-12">
          <input
            type="text"
            placeholder="Rechercher un artiste ou un pays..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-white/5 backdrop-blur-sm border border-white/10 text-white px-6 py-4 rounded-lg placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as any)}
            className="bg-white/5 backdrop-blur-sm border border-white/10 text-white px-6 py-4 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
          >
            <option value="default">Tri par défaut</option>
            <option value="name">Nom A-Z</option>
            <option value="country">Pays A-Z</option>
          </select>
        </div>

        {/* Artists Grid */}
        {loading ? (
          <div className="text-center py-24">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/60">Chargement des artistes...</p>
          </div>
        ) : currentArtists.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-16 text-center">
            <p className="text-white/60 text-lg">🎭 Aucun artiste trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentArtists.map((artist) => (
              <Link
                key={artist.id}
                href={`/artists/${artist.slug}`}
                className="group"
              >
                <article className="h-full flex flex-col bg-white/5 border border-white/10 hover:border-white/30 rounded-lg overflow-hidden transition-all duration-300 hover:bg-white/[0.08]">
                  {/* Image */}
                  <div className="relative aspect-square bg-white/5 overflow-hidden">
                    <Image
                      src={artist.image || "/placeholder.jpg"}
                      alt={artist.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-lg font-bold mb-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {artist.name}
                    </h3>

                    <p className="text-white/60 text-sm mb-4 line-clamp-1">
                      🌍 {artist.country || "Non spécifié"}
                    </p>

                    <p className="text-white/70 text-sm line-clamp-3 flex-1 mb-4">
                      {artist.bio || "Aucune description"}
                    </p>

                    {/* Social Icons */}
                    {(artist.spotify_url ||
                      artist.youtube_url ||
                      artist.instagram_url ||
                      artist.twitter_url ||
                      artist.tiktok_url) && (
                      <div className="flex gap-3 mb-4">
                        {artist.spotify_url && (
                          <a
                            href={artist.spotify_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-2xl hover:text-cyan-400 transition-colors"
                            title="Spotify"
                          >
                            <FaSpotify />
                          </a>
                        )}
                        {artist.youtube_url && (
                          <a
                            href={artist.youtube_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-2xl hover:text-red-500 transition-colors"
                            title="YouTube"
                          >
                            <FaYoutube />
                          </a>
                        )}
                        {artist.instagram_url && (
                          <a
                            href={artist.instagram_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-2xl hover:text-pink-500 transition-colors"
                            title="Instagram"
                          >
                            <FaInstagram />
                          </a>
                        )}
                        {artist.twitter_url && (
                          <a
                            href={artist.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-2xl hover:text-blue-400 transition-colors"
                            title="Twitter"
                          >
                            <FaTwitter />
                          </a>
                        )}
                        {artist.tiktok_url && (
                          <a
                            href={artist.tiktok_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-2xl hover:text-black transition-colors"
                            title="TikTok"
                          >
                            <FaTiktok />
                          </a>
                        )}
                      </div>
                    )}

                    <button className="w-full py-3 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white transition-colors">
                      Voir le profil →
                    </button>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredArtists.length > artistsPerPage && (
          <div className="flex justify-center mt-12 gap-2">
            {Array.from(
              { length: Math.ceil(filteredArtists.length / artistsPerPage) },
              (_, i) => i + 1
            ).map((number) => (
              <button
                key={number}
                onClick={() => paginate(number)}
                className={`px-4 py-2 rounded-lg font-semibold ${
                  currentPage === number
                    ? "bg-cyan-500 text-black"
                    : "bg-white/5 text-white hover:bg-cyan-500/30"
                }`}
              >
                {number}
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
