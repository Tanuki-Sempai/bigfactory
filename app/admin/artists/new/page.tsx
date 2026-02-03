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
  platform: string;
  url: string;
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

export default function NewArtistPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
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
    }
  }, [isAdmin, adminLoading, router]);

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
      setImageMode('url');
      setImageFile(null);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const timestamp = Date.now();
    const filename = `artists/new/${timestamp}-${file.name}`;

    const { data, error } = await supabase.storage
      .from('images')
      .upload(filename, file);

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('images')
      .getPublicUrl(filename);

    return publicUrl.publicUrl;
  };

  const addSocialLink = () => {
    if (!newUrl.trim()) return;

    if (socialLinks.some(link => link.platform === newPlatform)) {
      alert('Ce réseau social est déjà ajouté');
      return;
    }

    setSocialLinks([...socialLinks, { platform: newPlatform, url: newUrl }]);
    setNewUrl('');
    setNewPlatform('spotify');
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (!formData.name.trim()) throw new Error('Le nom est requis');
      if (!formData.country.trim()) throw new Error('Le pays est requis');

      let imageUrlFinal = '';
      if (imageFile) {
        imageUrlFinal = await uploadImage(imageFile);
      } else if (imageMode === 'url' && imageUrl.trim()) {
        imageUrlFinal = imageUrl;
      }

      // Create artist
      const { data: artistData, error: createError } = await supabase
        .from('artists')
        .insert({
          name: formData.name,
          bio: formData.bio,
          country: formData.country,
          status: formData.status,
          slug: formData.slug,
          image: imageUrlFinal,
        })
        .select()
        .single();

      if (createError) throw createError;

      // Add social links
      if (socialLinks.length > 0) {
        const { error: linksError } = await supabase
          .from('artist_social_links')
          .insert(
            socialLinks.map(link => ({
              artist_id: artistData.id,
              platform: link.platform,
              url: link.url,
            }))
          );

        if (linksError) throw linksError;
      }

      router.push('/admin/artists');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Vérification des permissions...</p>
        </div>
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
            Créer un <span className="text-cyan-400">nouvel artiste</span>
          </h1>
        </div>
      </section>

      {/* Form */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-6 bg-red-600/20 border border-red-500/30 text-red-400 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            
            {/* Image Section */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">Photo de profil</h2>
              
              {/* Preview */}
              {imagePreview && (
                <div className="mb-6 bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full aspect-square object-cover"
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
                <label className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-white/20 hover:border-white/40 rounded-lg cursor-pointer transition-colors bg-white/5 hover:bg-white/10">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white/80">Cliquer pour importer</p>
                    <p className="text-xs text-white/50 mt-1">PNG, JPG, WebP</p>
                  </div>
                </label>
              )}

              {/* Cloudinary URL */}
              {imageMode === 'url' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">URL Cloudinary</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={handleImageUrlChange}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  />
                </div>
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
              
              {/* Existing Links */}
              {socialLinks.length > 0 && (
                <div className="mb-6 space-y-3">
                  {socialLinks.map((link, index) => {
                    const platform = SOCIAL_PLATFORMS.find(p => p.id === link.platform);
                    const Icon = platform?.icon;
                    
                    return (
                      <div
                        key={index}
                        className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 md:p-4 rounded-lg border ${platform?.bgColor} transition-colors`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {Icon && <Icon className={`text-xl md:text-2xl flex-shrink-0 ${platform?.color}`} />}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs md:text-sm text-white/60 font-bold">{platform?.label || link.platform}</p>
                            <p className="text-sm md:text-base text-white/80 break-all truncate">{link.url}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSocialLink(index)}
                          className="px-3 py-1.5 md:py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 rounded-lg text-xs md:text-sm font-semibold transition-colors flex-shrink-0"
                        >
                          Supprimer
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add New Link */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-4">
                <p className="text-sm font-semibold text-white/60">Ajouter un lien</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-2 text-white/60">Plateforme</label>
                    <select
                      value={newPlatform}
                      onChange={(e) => setNewPlatform(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                    >
                      {SOCIAL_PLATFORMS.map(platform => (
                        <option 
                          key={platform.id} 
                          value={platform.id}
                          disabled={socialLinks.some(link => link.platform === platform.id)}
                        >
                          {platform.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-2 text-white/60">URL</label>
                    <input
                      type="url"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addSocialLink}
                  disabled={!newUrl.trim()}
                  className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-semibold transition-colors text-sm"
                >
                  + Ajouter ce lien
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                {saving ? 'Création...' : '✓ Créer l\'artiste'}
              </button>

              <Link
                href="/admin/artists"
                className="flex-1 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors text-center border border-white/10"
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