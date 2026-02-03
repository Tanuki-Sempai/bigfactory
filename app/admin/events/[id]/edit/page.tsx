'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';
import { FaTrash, FaPlus } from 'react-icons/fa';

type EventLink = {
  id: string;
  label: string;
  url: string;
};

type Event = {
  id: string;
  title: string;
  slug: string;
  description: string;
  date: string;
  location: string;
  image: string;
  category: string;
  capacity: number;
  registered: number;
  status: string;
  event_links?: EventLink[];
};

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = typeof params?.id === 'string' ? params.id : (params?.id as any)?.[0];

  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageMode, setImageMode] = useState<'preview' | 'url'>('preview');
  const [eventLinks, setEventLinks] = useState<EventLink[]>([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (isAdmin && eventId) {
      fetchEvent();
    }
  }, [isAdmin, adminLoading, eventId]);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*, event_links(*)')
        .eq('id', eventId)
        .single();

      if (error || !data) {
        router.push('/admin/events');
        return;
      }

      setEvent(data as Event);
      setImagePreview(data.image);
      setImageUrl(data.image || '');
      setEventLinks(data.event_links || []);
    } catch (err) {
      console.error('Erreur:', err);
      router.push('/admin/events');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const handleTitleChange = (title: string) => {
    if (event) {
      setEvent({ ...event, title, slug: generateSlug(title) });
    }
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
    const filename = `events/${eventId}/${timestamp}`;

    const { data, error } = await supabase.storage
      .from('images')
      .upload(filename, file, { upsert: true });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('images')
      .getPublicUrl(filename);

    return publicUrl.publicUrl;
  };

  const addLink = async () => {
    if (!newLinkLabel.trim() || !newLinkUrl.trim()) {
      alert('Remplissez le label et l\'URL');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('event_links')
        .insert([
          {
            event_id: eventId,
            label: newLinkLabel,
            url: newLinkUrl,
          },
        ])
        .select();

      if (error) throw error;

      setEventLinks([...eventLinks, data[0]]);
      setNewLinkLabel('');
      setNewLinkUrl('');
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const removeLink = async (id: string) => {
    try {
      const { error } = await supabase
        .from('event_links')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setEventLinks(eventLinks.filter(link => link.id !== id));
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    setError('');
    setSaving(true);

    try {
      if (!event.title.trim()) throw new Error('Le titre est requis');
      if (!event.slug.trim()) throw new Error('Le slug est requis');
      if (!event.date) throw new Error('La date est requise');
      if (!event.location.trim()) throw new Error('Le lieu est requis');

      let imageUrlFinal = event.image;

      if (imageFile) {
        imageUrlFinal = await uploadImage(imageFile);
      } else if (imageMode === 'url' && imageUrl.trim()) {
        imageUrlFinal = imageUrl;
      }

      const { error } = await supabase
        .from('events')
        .update({
          title: event.title,
          slug: event.slug,
          description: event.description,
          date: event.date,
          location: event.location,
          image: imageUrlFinal,
          category: event.category,
          capacity: parseInt(event.capacity.toString()),
          status: event.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', eventId);

      if (error) throw error;

      router.push('/admin/events');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour');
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

  if (!event) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20">
        <section className="container mx-auto px-4 md:px-6 py-12 md:py-20 text-center">
          <p className="text-white/60 mb-4 text-sm md:text-base">Événement non trouvé</p>
          <Link href="/admin/events" className="text-cyan-400 hover:text-cyan-300 text-sm md:text-base">
            ← Retour aux événements
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-6 md:py-12 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/admin/events"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-4 md:mb-6 transition-colors group text-xs md:text-sm"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour aux événements</span>
          </Link>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
            Modifier <span className="text-cyan-400 break-words">{event.title}</span>
          </h1>
        </div>
      </section>

      {/* Form */}
      <section className="container mx-auto px-4 md:px-6 py-6 md:py-12">
        <div className="max-w-5xl mx-auto">
          {error && (
            <div className="mb-6 bg-red-600/20 border border-red-500/30 text-red-400 p-3 md:p-4 rounded-lg text-xs md:text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            
            {/* Image Section */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-base md:text-lg font-bold mb-4">Image de l'événement</h2>
              
              {/* Preview */}
              {imagePreview && (
                <div className="mb-6 bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full aspect-video object-cover"
                  />
                </div>
              )}

              {/* Tabs */}
              <div className="flex gap-2 mb-4 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setImageMode('preview')}
                  className={`px-3 md:px-4 py-2 text-xs md:text-sm font-semibold border-b-2 transition-colors ${
                    imageMode === 'preview'
                      ? 'border-cyan-400 text-cyan-400'
                      : 'border-transparent text-white/60 hover:text-white'
                  }`}
                >
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-3 md:px-4 py-2 text-xs md:text-sm font-semibold border-b-2 transition-colors ${
                    imageMode === 'url'
                      ? 'border-cyan-400 text-cyan-400'
                      : 'border-transparent text-white/60 hover:text-white'
                  }`}
                >
                  URL
                </button>
              </div>

              {/* Upload File */}
              {imageMode === 'preview' && (
                <label className="flex items-center justify-center w-full px-4 py-6 md:py-8 border-2 border-dashed border-white/20 hover:border-white/40 rounded-lg cursor-pointer transition-colors bg-white/5 hover:bg-white/10">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <div className="text-center">
                    <p className="text-xs md:text-sm font-semibold text-white/80">Cliquer pour importer</p>
                    <p className="text-xs text-white/50 mt-1">PNG, JPG, WebP</p>
                  </div>
                </label>
              )}

              {/* URL */}
              {imageMode === 'url' && (
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">URL de l'image</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={handleImageUrlChange}
                    placeholder="https://..."
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  />
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-base md:text-lg font-bold mb-4">Informations</h2>
              
              <div className="space-y-4">
                {/* Titre */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Titre *</label>
                  <input
                    type="text"
                    required
                    value={event.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Titre de l'événement"
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Slug (URL) *</label>
                  <input
                    type="text"
                    required
                    value={event.slug}
                    onChange={(e) => setEvent({...event, slug: e.target.value})}
                    placeholder="slug-de-l-evenement"
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm font-mono"
                  />
                </div>

                {/* Lieu */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Lieu *</label>
                  <input
                    type="text"
                    required
                    value={event.location}
                    onChange={(e) => setEvent({...event, location: e.target.value})}
                    placeholder="Lieu de l'événement"
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Date et heure *</label>
                  <input
                    type="datetime-local"
                    required
                    value={event.date}
                    onChange={(e) => setEvent({...event, date: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  />
                </div>

                {/* Catégorie et Capacité */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs md:text-sm font-semibold mb-2">Catégorie</label>
                    <input
                      type="text"
                      value={event.category}
                      onChange={(e) => setEvent({...event, category: e.target.value})}
                      placeholder="Concert, Festival, etc."
                      className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs md:text-sm font-semibold mb-2">Capacité</label>
                    <input
                      type="number"
                      value={event.capacity}
                      onChange={(e) => setEvent({...event, capacity: parseInt(e.target.value)})}
                      min="1"
                      className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                    />
                  </div>
                </div>

                {/* Statut */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Statut *</label>
                  <select
                    value={event.status}
                    onChange={(e) => setEvent({...event, status: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  >
                    <option value="published">Publié</option>
                    <option value="draft">Brouillon</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-2">Description</label>
                  <textarea
                    value={event.description}
                    onChange={(e) => setEvent({...event, description: e.target.value})}
                    placeholder="Description de l'événement"
                    rows={5}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Event Links */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-base md:text-lg font-bold mb-4">Liens (Billetterie, etc.)</h2>
              
              {/* Existing Links */}
              {eventLinks.length > 0 && (
                <div className="mb-6 space-y-3">
                  {eventLinks.map((link) => (
                    <div
                      key={link.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 md:p-4 bg-white/5 border border-white/10 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs md:text-sm font-bold text-white/80 truncate">{link.label}</p>
                        <p className="text-xs text-cyan-400 break-all">{link.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLink(link.id)}
                        className="flex-shrink-0 p-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <FaTrash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Link */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-4">
                <p className="text-xs md:text-sm font-semibold text-white/60">Ajouter un lien</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-2 text-white/60">Label</label>
                    <input
                      type="text"
                      value={newLinkLabel}
                      onChange={(e) => setNewLinkLabel(e.target.value)}
                      placeholder="Ex: Billetterie, Événement Facebook..."
                      className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-xs md:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-2 text-white/60">URL</label>
                    <input
                      type="url"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-xs md:text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addLink}
                  disabled={!newLinkLabel.trim() || !newLinkUrl.trim()}
                  className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-semibold transition-colors text-xs md:text-sm flex items-center justify-center gap-2"
                >
                  <FaPlus size={14} /> Ajouter ce lien
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-colors text-sm md:text-base"
              >
                {saving ? 'Mise à jour...' : '✓ Sauvegarder'}
              </button>

              <Link
                href="/admin/events"
                className="flex-1 bg-white/5 hover:bg-white/10 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-colors text-center border border-white/10 text-sm md:text-base"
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