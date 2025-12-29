"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAdmin } from "@/lib/hooks/useAdmin";
import Link from "next/link";

export default function EditArtistPage() {
  const router = useRouter();
  const params = useParams();
  const artistId = params.id as string;
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    image: "",
    country: "",
    status: "active",
    slug: "",
    spotify_url: "",
    video_url: "",
    youtube_channel_url: "",
    instagram_url: "",
    facebook_url: "",
    twitter_url: "",
    tiktok_url: "",
    spotify_embed_uri: "",
  });

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push("/dashboard");
      return;
    }
    if (isAdmin && artistId) {
      fetchArtist();
    }
  }, [isAdmin, adminLoading, artistId]);

  const fetchArtist = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("artists")
      .select("*")
      .eq("id", artistId)
      .single();

    if (error || !data) {
      setError("Artiste introuvable");
      setLoading(false);
      return;
    }

    setFormData({
      name: data.name || "",
      bio: data.bio || "",
      image: data.image || "",
      country: data.country || "",
      status: data.status || "active",
      slug: data.slug || "",
      spotify_url: data.spotify_url || "",
      video_url: data.video_url || "",
      youtube_channel_url: data.youtube_channel_url || "",
      instagram_url: data.instagram_url || "",
      facebook_url: data.facebook_url || "",
      twitter_url: data.twitter_url || "",
      tiktok_url: data.tiktok_url || "",
      spotify_embed_uri: data.spotify_embed_uri || "",
    });
    setLoading(false);
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (!formData.name.trim()) {
        throw new Error("Le nom est requis");
      }

      if (!formData.slug.trim()) {
        throw new Error("Le slug ne peut pas être vide");
      }

      const { error } = await supabase
        .from("artists")
        .update({
          name: formData.name,
          bio: formData.bio,
          image: formData.image,
          country: formData.country,
          status: formData.status,
          slug: formData.slug,
          spotify_url: formData.spotify_url || null,
          video_url: formData.video_url || null,
          youtube_channel_url: formData.youtube_channel_url || null,
          instagram_url: formData.instagram_url || null,
          facebook_url: formData.facebook_url || null,
          twitter_url: formData.twitter_url || null,
          tiktok_url: formData.tiktok_url || null,
          spotify_embed_uri: formData.spotify_embed_uri || null,
        })
        .eq("id", artistId);

      if (error) throw error;

      router.push("/admin/artists");
    } catch (err: any) {
      setError(err.message || "Erreur lors de la modification");
    } finally {
      setSaving(false);
    }
  };

  const deleteArtist = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet artiste ?")) return;

    const { error } = await supabase.from("artists").delete().eq("id", artistId);

    if (error) {
      setError("Erreur lors de la suppression");
      return;
    }

    router.push("/admin/artists");
  };

  if (adminLoading || !isAdmin || loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">
            {loading ? "Chargement..." : "Vérification des permissions..."}
          </p>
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
            Modifier
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              {formData.name || "l'artiste"}
            </span>
          </h1>

          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      <section className="container mx-auto px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/admin/artists"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour aux artistes</span>
          </Link>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6 flex items-start gap-3">
              <div className="text-xl mt-0.5">⚠️</div>
              <div>
                <p className="font-medium">Erreur</p>
                <p className="text-sm text-red-300/80">{error}</p>
              </div>
            </div>
          )}

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-8 hover:border-white/20 transition-colors duration-300">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Nom de l'artiste"
                  className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Slug (Auto-généré)
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="slug-auto-genere"
                  className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                    Pays
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                    Statut
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                  >
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                />
                {formData.image && (
                  <div className="mt-3 bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                    <img src={formData.image} alt="Preview" className="w-full h-48 object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Description de l'artiste"
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 resize-none transition-all duration-300"
                />
              </div>

              <div className="border-t border-white/10 pt-6">
                <p className="text-sm text-white/80 font-bold mb-4">🔗 Réseaux Sociaux</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      Spotify
                    </label>
                    <input
                      type="url"
                      value={formData.spotify_url}
                      onChange={(e) => setFormData({ ...formData, spotify_url: e.target.value })}
                      placeholder="https://spotify.com/artist/..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      YouTube - Vidéo (pour embed)
                    </label>
                    <input
                      type="url"
                      value={formData.video_url}
                      onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                      placeholder="https://youtube.com/watch?v=xxxxx"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                    <p className="text-xs text-white/50 mt-1">URL d'une vidéo spécifique à afficher en embed</p>
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      YouTube - Chaîne (lien externe)
                    </label>
                    <input
                      type="url"
                      value={formData.youtube_channel_url}
                      onChange={(e) => setFormData({ ...formData, youtube_channel_url: e.target.value })}
                      placeholder="https://youtube.com/@nomdelachaine"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                    <p className="text-xs text-white/50 mt-1">URL de la chaîne YouTube (bouton vers la chaîne)</p>
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      Instagram
                    </label>
                    <input
                      type="url"
                      value={formData.instagram_url}
                      onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      Twitter/X
                    </label>
                    <input
                      type="url"
                      value={formData.twitter_url}
                      onChange={(e) => setFormData({ ...formData, twitter_url: e.target.value })}
                      placeholder="https://twitter.com/..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      Facebook
                    </label>
                    <input
                      type="url"
                      value={formData.facebook_url}
                      onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                      placeholder="https://facebook.com/..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                      TikTok
                    </label>
                    <input
                      type="url"
                      value={formData.tiktok_url}
                      onChange={(e) => setFormData({ ...formData, tiktok_url: e.target.value })}
                      placeholder="https://tiktok.com/@..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">
                  🎵 URI Spotify Embed (optionnel)
                </label>
                <input
                  type="text"
                  value={formData.spotify_embed_uri}
                  onChange={(e) => setFormData({ ...formData, spotify_embed_uri: e.target.value })}
                  placeholder="spotify:artist:ID"
                  className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300 mb-2"
                />
                <p className="text-xs text-white/50">Ex: spotify:artist:74ASZWbe4lXaubB0YVgXjB</p>
              </div>

              <div className="space-y-3 pt-6 border-t border-white/10">
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-cyan-500/25"
                  >
                    {saving ? "⏳ Enregistrement..." : "✓ Enregistrer les modifications"}
                  </button>
                  <Link
                    href="/admin/artists"
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors text-center"
                  >
                    Annuler
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={deleteArtist}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/25"
                >
                  🗑️ Supprimer cet artiste
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}