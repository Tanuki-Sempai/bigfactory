'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';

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
};

export default function AdminEventsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }
    if (isAdmin) fetchEvents();
  }, [isAdmin, adminLoading]);

  useEffect(() => {
    applyFilters();
  }, [events, search, status, category]);

  const fetchEvents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: false });
    setEvents(data || []);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...events];

    if (search) {
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.location.toLowerCase().includes(search.toLowerCase()) ||
        e.description?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== 'all') {
      filtered = filtered.filter(e => e.status === status);
    }

    if (category !== 'all') {
      filtered = filtered.filter(e => e.category === category);
    }

    setFilteredEvents(filtered);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('events')
      .update({ status: newStatus })
      .eq('id', id);
    if (!error) {
      fetchEvents();
    }
  };

  const deleteEvent = async (id: string, title: string) => {
    if (!confirm(`Supprimer "${title}" ?`)) return;
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);
    if (!error) {
      fetchEvents();
    }
  };

  const categories = [...new Set(events.map(e => e.category).filter(Boolean))];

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
              événements
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-8">
            {filteredEvents.length} événement{filteredEvents.length > 1 ? 's' : ''}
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
              <h2 className="text-2xl md:text-3xl font-bold">Événements</h2>
              <Link
                href="/admin/events/new"
                className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 py-2.5 rounded-lg font-semibold transition-all text-sm md:text-base"
              >
                + Nouvel événement
              </Link>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Titre, lieu..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div>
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

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Catégorie</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Toutes</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Content - Desktop Table / Mobile Cards */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="inline-flex flex-col items-center">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white/60 text-sm">Chargement des événements...</p>
              </div>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg mb-6">Aucun événement trouvé</p>
              <Link
                href="/admin/events/new"
                className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 md:px-8 py-3 rounded-lg font-semibold transition-all"
              >
                Créer le premier événement
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Événement</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Cap. Max</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredEvents.map(event => (
                      <tr key={event.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-14 h-14 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                              {event.image && (
                                <img
                                  src={event.image}
                                  alt={event.title}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">{event.title}</p>
                              <p className="text-xs text-white/40 truncate">{event.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {new Date(event.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm font-semibold text-cyan-400">
                          {event.capacity}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleStatus(event.id, event.status)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              event.status === 'published'
                                ? 'bg-green-600/20 border-green-500/30 text-green-400 hover:border-green-500/50'
                                : 'bg-white/10 border-white/20 text-white/60 hover:border-white/30'
                            }`}
                          >
                            {event.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-3">
                            <a
                              href={`/events/${event.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white/60 hover:text-white transition-colors text-sm font-semibold"
                            >
                              👁️
                            </a>
                            <Link
                              href={`/admin/events/${event.id}/edit`}
                              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                            >
                              ✏️
                            </Link>
                            <button
                              onClick={() => deleteEvent(event.id, event.title)}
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
                {filteredEvents.map(event => (
                  <div key={event.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors">
                    <div className="flex gap-4 mb-3">
                      {event.image && (
                        <div className="relative w-16 h-16 bg-white/10 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={event.image}
                            alt={event.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white truncate text-sm">{event.title}</p>
                        <p className="text-xs text-white/40 truncate mb-2">{event.location}</p>
                        <div className="flex flex-wrap gap-2">
                          {event.category && (
                            <span className="text-xs bg-white/10 text-white/70 px-2 py-1 rounded">{event.category}</span>
                          )}
                          <span 
                            onClick={() => toggleStatus(event.id, event.status)}
                            className={`text-xs font-bold px-2 py-1 rounded cursor-pointer transition-all border ${
                              event.status === 'published'
                                ? 'bg-green-600/20 border-green-500/30 text-green-400'
                                : 'bg-white/10 border-white/20 text-white/60'
                            }`}
                          >
                            {event.status === 'published' ? '✓ Publié' : '⏳ Brouillon'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                      <span className="text-xs text-white/50">
                        {new Date(event.date).toLocaleDateString('fr-FR')} • Cap. {event.capacity}
                      </span>
                      <div className="flex gap-3">
                        <a
                          href={`/events/${event.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white/60 hover:text-white transition-colors text-sm"
                        >
                          👁️
                        </a>
                        <Link
                          href={`/admin/events/${event.id}/edit`}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
                        >
                          ✏️
                        </Link>
                        <button
                          onClick={() => deleteEvent(event.id, event.title)}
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