'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';

type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string;
  category: string;
  capacity: number;
  registered: number;
  status: string;
};

export default function AdminEventsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    image: '',
    category: '',
    capacity: 100,
    status: 'published'
  });

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }
    if (isAdmin) fetchEvents();
  }, [isAdmin, adminLoading]);

  useEffect(() => {
    applyFilters();
  }, [events, statusFilter, searchTerm]);

  const fetchEvents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    setEvents(data || []);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...events];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(e => e.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (!formData.title.trim()) {
        throw new Error('Le titre est requis');
      }
      if (!formData.date) {
        throw new Error('La date est requise');
      }
      if (!formData.location.trim()) {
        throw new Error('Le lieu est requis');
      }

      const { error } = await supabase.from('events').insert({
        title: formData.title,
        description: formData.description,
        date: formData.date,
        location: formData.location,
        image: formData.image,
        category: formData.category,
        capacity: parseInt(formData.capacity.toString()),
        registered: 0,
        status: formData.status
      });

      if (error) throw error;

      setFormData({
        title: '',
        description: '',
        date: '',
        location: '',
        image: '',
        category: '',
        capacity: 100,
        status: 'published'
      });
      setShowForm(false);
      fetchEvents();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return;
    await supabase.from('events').delete().eq('id', id);
    fetchEvents();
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
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              événements
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {filteredEvents.length} événement{filteredEvents.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/admin"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {/* Filters Section */}
          <div className="mb-12 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Titre, lieu, catégorie..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Statut</label>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
                >
                  + Nouvel événement
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6 flex items-start gap-3">
              <div className="text-xl mt-0.5">⚠️</div>
              <div>
                <p className="font-medium">Erreur</p>
                <p className="text-sm text-red-300/80">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          {showForm && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-12 hover:border-white/20 transition-colors duration-300">
              <h2 className="text-xl font-bold mb-4">Créer un événement</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Titre *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="Titre de l'événement"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Lieu *</label>
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      placeholder="Lieu de l'événement"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Date et heure *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Catégorie</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      placeholder="Concert, Festival, etc."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Capacité</label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Image URL</label>
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({...formData, image: e.target.value})}
                      placeholder="https://..."
                      className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Description de l'événement"
                    rows={4}
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-cyan-500 text-white px-4 py-2 rounded-lg placeholder:text-white/20 focus:outline-none focus:bg-white/10 resize-none transition-all duration-300"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-cyan-500/25"
                  >
                    {saving ? '⏳ Création...' : '✓ Créer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Events Table */}
          {loading ? (
            <div className="text-center py-24">
              <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/60">Chargement des événements...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-16 text-center hover:border-white/20 transition-colors duration-300">
              <p className="text-white/60 text-lg">📭 Aucun événement trouvé</p>
            </div>
          ) : (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-white/20 transition-colors duration-300">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Événement</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Lieu</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Inscriptions</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredEvents.map(event => (
                    <tr key={event.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold">{event.title}</div>
                        {event.category && <div className="text-sm text-white/60">{event.category}</div>}
                      </td>
                      <td className="px-6 py-4 text-sm text-white/80">
                        📍 {event.location}
                      </td>
                      <td className="px-6 py-4 font-semibold text-cyan-400">
                        {event.registered}/{event.capacity}
                        {event.registered >= event.capacity && (
                          <span className="text-red-400 text-xs font-bold ml-2">● Complet</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border ${
                          event.status === 'published'
                            ? 'bg-green-600/20 border-green-500/30 text-green-400'
                            : 'bg-gray-600/20 border-gray-500/30 text-gray-400'
                        }`}>
                          {event.status === 'published' ? '✓ Publié' : 'Brouillon'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/60">
                        {new Date(event.date).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedEvent(event)}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                        >
                          Voir détails →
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

      {/* Event Details Sidebar */}
      {selectedEvent && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedEvent(null)}
          />
          <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
            
            {/* Sidebar Header */}
            <div className="sticky top-20 bg-black border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="text-cyan-400">🎉</span>
                {selectedEvent.title}
              </h2>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-white/60 hover:text-white text-2xl transition-colors hover:bg-white/10 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Sidebar Content */}
            <div className="p-6 space-y-4 pb-12">
              
              {/* Status & Capacity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Statut</p>
                  <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                    selectedEvent.status === 'published'
                      ? 'bg-green-600/20 border-green-500/30 text-green-400'
                      : 'bg-gray-600/20 border-gray-500/30 text-gray-400'
                  }`}>
                    {selectedEvent.status === 'published' ? '✓ Publié' : 'Brouillon'}
                  </span>
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Capacité</p>
                  <p className="text-2xl font-bold text-cyan-400">{selectedEvent.registered}/{selectedEvent.capacity}</p>
                </div>
              </div>

              {/* Details */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                  <span>ℹ️</span>
                  Détails
                </p>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-white/50 font-bold">Titre</p>
                    <p className="text-sm text-white/80">{selectedEvent.title}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 font-bold">Lieu</p>
                    <p className="text-sm text-white/80">📍 {selectedEvent.location}</p>
                  </div>
                  {selectedEvent.category && (
                    <div>
                      <p className="text-xs text-white/50 font-bold">Catégorie</p>
                      <p className="text-sm text-white/80">{selectedEvent.category}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Date & Time */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2 flex items-center gap-2">
                  <span>📅</span>
                  Date et heure
                </p>
                <p className="text-sm text-white/80">
                  {new Date(selectedEvent.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              {/* Description */}
              {selectedEvent.description && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                    <span>📝</span>
                    Description
                  </p>
                  <p className="text-sm text-white/80">{selectedEvent.description}</p>
                </div>
              )}

              {/* Image */}
              {selectedEvent.image && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors duration-300">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                    <span>🖼️</span>
                    Image
                  </p>
                  <a href={selectedEvent.image} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 text-sm font-mono break-all">
                    {selectedEvent.image}
                  </a>
                </div>
              )}

              {/* Delete Button */}
              <button
                onClick={() => {
                  deleteEvent(selectedEvent.id);
                  setSelectedEvent(null);
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-red-500/25"
              >
                🗑️ Supprimer cet événement
              </button>

            </div>
          </div>
        </>
      )}

    </main>
  );
}