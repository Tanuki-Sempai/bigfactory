"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAdmin } from "@/lib/hooks/useAdmin";
import Link from "next/link";

export default function NewArtistPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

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
    }
  }, [isAdmin, adminLoading, router]);

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleNameChange = (name: string) => {
    setFormData({ ...formData, name, slug: generateSlug(name) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (!formData.name.trim()) throw new Error("Le nom est requis");

      const { error } = await supabase.from("artists").insert({
        ...formData,
        spotify_url: formData.spotify_url || null,
        video_url: formData.video_url || null,
        youtube_channel_url: formData.youtube_channel_url || null,
        instagram_url: formData.instagram_url || null,
        facebook_url: formData.facebook_url || null,
        twitter_url: formData.twitter_url || null,
        tiktok_url: formData.tiktok_url || null,
        spotify_embed_uri: formData.spotify_embed_uri || null,
      });

      if (error) throw error;
      router.push("/admin/artists");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center text-white">
        Vérification des permissions…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      <section className="container mx-auto px-6 py-16 max-w-3xl">
        <Link
          href="/admin/artists"
          className="inline-flex items-center text-cyan-400 hover:text-cyan-300 mb-8"
        >
          ← Retour aux artistes
        </Link>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nom */}
            <div>
              <label className="block text-xs uppercase mb-2">Nom *</label>
              <input
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3"
              />
            </div>

            {/* Slug */}
            <div>
              <label className="block text-xs uppercase mb-2">Slug</label>
              <input
                value={formData.slug}
                onChange={(e) =>
                  setFormData({ ...formData, slug: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3"
              />
            </div>

            {/* Image */}
            <div>
              <label className="block text-xs uppercase mb-2">Image URL</label>
              <input
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3"
              />
              {formData.image && (
                <img
                  src={formData.image}
                  className="mt-3 h-40 object-cover rounded-lg"
                />
              )}
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs uppercase mb-2">Bio</label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3"
              />
            </div>

            <div className="border-t border-white/10 pt-6">
              <p className="text-sm text-white/80 font-bold mb-4">
                🔗 Réseaux Sociaux
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                    Spotify
                  </label>
                  <input
                    type="url"
                    value={formData.spotify_url}
                    onChange={(e) =>
                      setFormData({ ...formData, spotify_url: e.target.value })
                    }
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
                    onChange={(e) =>
                      setFormData({ ...formData, video_url: e.target.value })
                    }
                    placeholder="https://youtube.com/watch?v=xxxxx"
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                  />
                  <p className="text-xs text-white/50 mt-1">
                    URL d'une vidéo spécifique à afficher en embed
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                    YouTube - Chaîne (lien externe)
                  </label>
                  <input
                    type="url"
                    value={formData.youtube_channel_url}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        youtube_channel_url: e.target.value,
                      })
                    }
                    placeholder="https://youtube.com/@nomdelachaine"
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 text-sm transition-all duration-300"
                  />
                  <p className="text-xs text-white/50 mt-1">
                    URL de la chaîne YouTube (bouton vers la chaîne)
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2">
                    Instagram
                  </label>
                  <input
                    type="url"
                    value={formData.instagram_url}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        instagram_url: e.target.value,
                      })
                    }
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
                    onChange={(e) =>
                      setFormData({ ...formData, twitter_url: e.target.value })
                    }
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
                    onChange={(e) =>
                      setFormData({ ...formData, facebook_url: e.target.value })
                    }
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
                    onChange={(e) =>
                      setFormData({ ...formData, tiktok_url: e.target.value })
                    }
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    spotify_embed_uri: e.target.value,
                  })
                }
                placeholder="spotify:artist:ID"
                className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300 mb-2"
              />
            </div>
            {/* Boutons */}
            <div className="flex gap-3 pt-4">
              <button
                disabled={saving}
                className="flex-1 bg-cyan-600 py-3 rounded-lg"
              >
                {saving ? "Création…" : "Créer l’artiste"}
              </button>
              <Link
                href="/admin/artists"
                className="flex-1 text-center bg-white/10 py-3 rounded-lg"
              >
                Annuler
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
