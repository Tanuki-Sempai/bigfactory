'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  profession: string;
  image: string;
  country: string;
  status: string;
  slug: string;
  artist_social_links?: SocialLink[];
};

const SOCIAL_PLATFORMS = [
  { id: 'spotify', label: 'Spotify', icon: FaSpotify, color: 'text-green-500', bgColor: 'bg-green-600/20 border-green-500/30' },
  { id: 'youtube', label: 'YouTube (Chaîne)', icon: FaYoutube, color: 'text-red-500', bgColor: 'bg-red-600/20 border-red-500/30' },
  { id: 'youtube_video', label: 'YouTube (Vidéo)', icon: FaYoutube, color: 'text-red-500', bgColor: 'bg-red-600/20 border-red-500/30' },
  { id: 'instagram', label: 'Instagram', icon: FaInstagram, color: 'text-pink-500', bgColor: 'bg-pink-600/20 border-pink-500/30' },
  { id: 'facebook', label: 'Facebook', icon: FaFacebook, color: 'text-blue-500', bgColor: 'bg-blue-600/20 border-blue-500/30' },
  { id: 'twitter', label: 'Twitter/X', icon: FaTwitter, color: 'text-white', bgColor: 'bg-white/10 border-white/20' },
  { id: 'tiktok', label: 'TikTok', icon: FaTiktok, color: 'text-white', bgColor: 'bg-white/10 border-white/20' },
  { id: 'soundcloud', label: 'SoundCloud', icon: FaSoundcloud, color: 'text-orange-500', bgColor: 'bg-orange-600/20 border-orange-500/30' },
  { id: 'bandcamp', label: 'Bandcamp', icon: FaBandcamp, color: 'text-cyan-400', bgColor: 'bg-cyan-600/20 border-cyan-500/30' },
  { id: 'snapchat', label: 'Snapchat', icon: FaSnapchat, color: 'text-yellow-400', bgColor: 'bg-yellow-600/20 border-yellow-500/30' },
  { id: 'applemusic', label: 'Apple Music', icon: FaApple, color: 'text-pink-600', bgColor: 'bg-pink-600/20 border-pink-500/30' },
  { id: 'website', label: 'Site Web', icon: FaGlobe, color: 'text-cyan-400', bgColor: 'bg-cyan-600/20 border-cyan-500/30' },
  { id: 'linkedin', label: 'LinkedIn', icon: FaLinkedin, color: 'text-blue-600', bgColor: 'bg-blue-600/20 border-blue-500/30' },
];

export default function EditArtistPage() {
  const router = useRouter();
  const params = useParams();
  const artistId = typeof params?.id === 'string' ? params.id : (params?.id as any)?.[0];

  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageMode, setImageMode] = useState<'preview' | 'url'>('preview');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [newPlatform, setNewPlatform] = useState('spotify');
  const [newUrl, setNewUrl] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    profession: 'Professionnel de la musique',
    country: '',
    status: 'published',
    slug: '',
  });

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (isAdmin && artistId) {
      fetchArtist();
    }
  }, [isAdmin, adminLoading, artistId]);

  const fetchArtist = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('*, artist_social_links(*)')
        .eq('id', artistId)
        .single();

      if (error || !data) {
        router.push('/admin/artists');
        return;
      }

      const artistData = data as Artist;
      setArtist(artistData);
      setFormData({
        name: artistData.name,
        bio: artistData.bio,
        profession: artistData.profession || 'Professionnel de la musique',
        country: artistData.country,
        status: artistData.status,
        slug: artistData.slug,
      });
      setImagePreview(artistData.image);
      setSocialLinks(artistData.artist_social_links || []);
    } catch (err) {
      console.error('Erreur:', err);
      router.push('/admin/artists');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const handleNameChange = (name: string) => {
    setFormData({ ...formData, name, slug: generateSlug(name) });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageMode('preview');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setImageUrl(url);
    if (url.trim()) {
      setImagePreview(url);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const timestamp = Date.now();
    const filename = `artists/${artistId}/${timestamp}`;

    const { data, error } = await supabase.storage
      .from('images')
      .upload(filename, file, { upsert: true });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('images')
      .getPublicUrl(filename);

    return publicUrl.publicUrl;
  };

  const addSocialLink = async () => {
    if (!newUrl.trim()) return;

    if (socialLinks.some(link => link.platform === newPlatform)) {
      alert('Ce réseau social est déjà ajouté');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('artist_social_links')
        .insert([
          {
            artist_id: artistId,
            platform: newPlatform,
            url: newUrl,
          },
        ])
        .select();

      if (error) throw error;

      setSocialLinks([...socialLinks, data[0]]);
      setNewUrl('');
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de l\'ajout du lien');
    }
  };

  const removeSocialLink = async (linkId: string) => {
    try {
      const { error } = await supabase
        .from('artist_social_links')
        .delete()
        .eq('id', linkId);

      if (error) throw error;

      setSocialLinks(socialLinks.filter(link => link.id !== linkId));
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la suppression du lien');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = imagePreview;

      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      } else if (imageMode === 'url' && imageUrl) {
        imageUrl = imageUrl;
      }

      const { error } = await supabase
        .from('artists')
        .update({
          name: formData.name,
          slug: formData.slug,
          bio: formData.bio,
          profession: formData.profession,
          country: formData.country,
          status: formData.status,
          image: imageUrl,
        })
        .eq('id', artistId);

      if (error) throw error;

      router.push('/admin/artists');
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (adminLoading || loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!isAdmin || !artist) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <p className="text-white/60">Accès refusé</p>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/admin/artists"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-6 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour aux artistes</span>
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold">
            Modifier <span className="text-cyan-400">{formData.name}</span>
          </h1>
        </div>
      </section>

      {/* Form */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">

          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            
            {/* Image Section */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">Photo de profil</h2>
              
              {/* Preview */}
              {imagePreview && (
                <div className="mb-6 bg-white/5 border border-white/10 rounded-lg overflow-hidden flex items-center justify-center" style={{ aspectRatio: '1' }}>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {/* Tabs */}
              <div className="flex gap-2 mb-4 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setImageMode('preview')}
                  className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                    imageMode === 'preview'
                      ? 'border-cyan-400 text-cyan-400'
                      : 'border-transparent text-white/60 hover:text-white'
                  }`}
                >
                  Upload fichier
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                    imageMode === 'url'
                      ? 'border-cyan-400 text-cyan-400'
                      : 'border-transparent text-white/60 hover:text-white'
                  }`}
                >
                  Lien Cloudinary
                </button>
              </div>

              {/* Upload File */}
              {imageMode === 'preview' && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg file:bg-cyan-600 file:border-none file:text-white file:px-4 file:py-2 file:rounded file:cursor-pointer hover:border-white/20 transition-colors"
                />
              )}

              {/* URL Input */}
              {imageMode === 'url' && (
                <input
                  type="url"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={handleImageUrlChange}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              )}
            </div>

            {/* Basic Info */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">Informations</h2>
              
              <div className="space-y-4">
                {/* Nom */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Nom *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Slug (URL) *</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-sm"
                  />
                </div>

                {/* Pays */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Pays *</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    required
                    placeholder="France, Canada, Belgique..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* Profession */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Profession</label>
                  <input
                    type="text"
                    value={formData.profession}
                    onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                    placeholder="Professionnel de la musique, DJ, Producteur..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  />
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Biographie</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={5}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
                  />
                </div>

                {/* Statut */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Statut *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    <option value="published">Publié</option>
                    <option value="draft">Brouillon</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Social Networks */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">Réseaux sociaux & Liens</h2>

              {/* Add New Link */}
              <div className="mb-6 space-y-3">
                <div className="flex gap-2">
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    {SOCIAL_PLATFORMS.map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={addSocialLink}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Ajouter
                  </button>
                </div>
              </div>

              {/* List Links */}
              {socialLinks.length > 0 && (
                <div className="space-y-2">
                  {socialLinks.map(link => {
                    const platform = SOCIAL_PLATFORMS.find(p => p.id === link.platform);
                    if (!platform) return null;
                    const Icon = platform.icon;

                    return (
                      <div key={link.id} className={`flex items-center justify-between p-3 rounded-lg border ${platform.bgColor}`}>
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <Icon className={`${platform.color} flex-shrink-0`} />
                          <div className="min-w-0">
                            <p className="text-xs text-white/60 font-semibold">{platform.label}</p>
                            <p className="text-sm text-white truncate">{link.url}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSocialLink(link.id)}
                          className="text-red-400 hover:text-red-300 transition-colors font-bold text-sm ml-2 flex-shrink-0"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                {saving ? 'Modification en cours...' : 'Modifier'}
              </button>
              <Link
                href="/admin/artists"
                className="px-6 py-3 rounded-lg font-bold bg-white/10 hover:bg-white/20 transition-colors"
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