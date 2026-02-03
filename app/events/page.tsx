'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { FaCalendar, FaMapPin, FaUsers, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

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

export default function EventsPage() {
  const supabase = createClient();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [events, searchTerm, categoryFilter, selectedDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'published')
        .order('date', { ascending: true });

      setEvents(data || []);

      const uniqueCategories = [...new Set((data || []).map(e => e.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...events];

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(e => e.category === categoryFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDate) {
      filtered = filtered.filter(e => e.date.startsWith(selectedDate));
    }

    setFilteredEvents(filtered);
  };

  const upcomingEvents = filteredEvents.filter(e => new Date(e.date) > new Date());
  const pastEvents = filteredEvents.filter(e => new Date(e.date) <= new Date());

  // Calendar logic
  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();

  let startingDayOfWeek = firstDay.getDay() - 1;
  if (startingDayOfWeek === -1) startingDayOfWeek = 6;

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getEventsOnDate = (day: number): Event[] => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date.startsWith(dateStr) && e.status === 'published');
  };

  const isSelectedDate = (day: number) => {
    if (!selectedDate) return false;
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return selectedDate === dateStr;
  };

  const handleDateClick = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayEvents = getEventsOnDate(day).filter(e => categoryFilter === 'all' ? true : e.category === categoryFilter);
    if (dayEvents.length > 0) {
      setSelectedDate(dateStr);
    }
  };

  const calendarDays = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 md:px-6 py-12 md:py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-4 md:mb-6">
            <span className="text-cyan-400 text-xs md:text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-3 md:px-4 py-2 bg-white/5 rounded-full">
              Événements
            </span>
          </div>
          
          <h1 className="text-3xl md:text-6xl lg:text-7xl font-bold mb-4 md:mb-6 text-white">
            Découvrez nos<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              événements
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60">
            {upcomingEvents.length} événement{upcomingEvents.length !== 1 ? 's' : ''} à venir
          </p>
          
          <div className="w-16 md:w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto mt-8"></div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-7xl mx-auto">
          
          {/* Calendar - FULL WIDTH */}
          <div className="mb-8 w-full">
            <div className="bg-white/5 border border-white/10 rounded-lg p-3">
              {/* Header */}
              <div className="flex items-center justify-between gap-2 mb-3 px-2">
                <h3 className="text-sm font-bold">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h3>
                <div className="flex items-center gap-1">
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 text-white px-2 py-1 rounded text-xs focus:outline-none focus:border-cyan-500/50"
                  >
                    <option value="all">Toutes</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <button onClick={previousMonth} className="p-1 hover:bg-white/10 rounded">
                    <FaChevronLeft size={14} />
                  </button>
                  <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded">
                    <FaChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Day names */}
              <div className="grid grid-cols-7 gap-1 px-2 mb-1">
                {dayNames.map(day => (
                  <div key={day} className="text-center text-xs font-bold text-white/40 py-1">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1 px-2">
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="aspect-square"></div>;
                  }

                  const dayEvents = getEventsOnDate(day).filter(e => categoryFilter === 'all' ? true : e.category === categoryFilter);
                  const hasEvents = dayEvents.length > 0;
                  const isSelected = isSelectedDate(day);
                  const isToday = day === new Date().getDate() && currentMonth.getMonth() === new Date().getMonth() && currentMonth.getFullYear() === new Date().getFullYear();
                  const firstEvent = dayEvents[0];

                  return (
                    <button
                      key={day}
                      onClick={() => handleDateClick(day)}
                      disabled={!hasEvents}
                      className={`
                        aspect-square rounded text-sm font-semibold flex flex-col items-center justify-center relative overflow-hidden group border
                        ${isSelected ? 'bg-cyan-600 border-cyan-300' : hasEvents ? 'bg-white/10 hover:bg-white/20 cursor-pointer border-cyan-500/40' : 'bg-white/[0.02] border-white/10'}
                        ${isToday && !isSelected ? 'ring-2 ring-cyan-400 ring-inset' : ''}
                      `}
                    >
                      {hasEvents && firstEvent?.image && (
                        <img src={firstEvent.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 transition-opacity" />
                      )}
                      <span className="relative z-10 text-white">{day}</span>
                      {hasEvents && <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-cyan-300 rounded-full"></div>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Clear Selection & Filters */}
          <div className="mb-8">
            {selectedDate && (
              <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-cyan-600/20 border border-cyan-500/30 rounded-lg px-4 md:px-6 py-3 md:py-4">
                <span className="text-sm md:text-base font-semibold">
                  📅 Événements du {new Date(selectedDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
                <button onClick={() => setSelectedDate(null)} className="text-cyan-400 hover:text-cyan-300 font-semibold text-sm whitespace-nowrap">
                  ✕ Réinitialiser
                </button>
              </div>
            )}

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Titre, lieu, description..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Catégorie</label>
                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Toutes les catégories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Events List */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/60 text-sm md:text-base">Chargement des événements...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg">
                {selectedDate ? 'Aucun événement ce jour' : 'Aucun événement trouvé'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {upcomingEvents.length > 0 && (
                <>
                  <h3 className="text-2xl md:text-3xl font-bold">📅 À venir</h3>
                  <div className="space-y-4">
                    {upcomingEvents.map(event => {
                      const isFull = event.registered >= event.capacity;
                      return (
                        <Link
                          key={event.id}
                          href={`/events/${event.slug}`}
                          className="group block bg-white/5 border border-white/10 hover:border-cyan-500/30 rounded-lg overflow-hidden transition-all hover:shadow-lg hover:shadow-cyan-500/20"
                        >
                          <div className="flex flex-col sm:flex-row">
                            {event.image && (
                              <div className="relative w-full sm:w-32 md:w-40 h-48 sm:h-auto overflow-hidden bg-white/5 flex-shrink-0">
                                <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                              </div>
                            )}

                            <div className="flex-1 p-4 md:p-6 flex flex-col justify-between">
                              <div>
                                {event.category && (
                                  <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
                                    {event.category}
                                  </p>
                                )}
                                
                                <h3 className="text-lg md:text-xl font-bold mb-2 group-hover:text-cyan-400 transition-colors">
                                  {event.title}
                                </h3>

                                <p className="text-white/60 text-sm line-clamp-2 mb-3">
                                  {event.description}
                                </p>
                              </div>

                              <div className="space-y-2 text-xs md:text-sm text-white/70">
                                <div className="flex items-center gap-2">
                                  <FaCalendar className="text-cyan-400 flex-shrink-0" />
                                  <span>
                                    {new Date(event.date).toLocaleDateString('fr-FR', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <FaMapPin className="text-cyan-400 flex-shrink-0" />
                                  <span className="truncate">{event.location}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <FaUsers className={`flex-shrink-0 ${isFull ? 'text-red-400' : 'text-cyan-400'}`} />
                                  <span className={isFull ? 'text-red-400 font-semibold' : ''}>
                                    {event.registered}/{event.capacity} inscrits
                                    {isFull && ' (complet)'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="hidden sm:flex items-center px-4 md:px-6">
                              <span className="text-cyan-400 group-hover:translate-x-1 transition-transform font-semibold text-lg">
                                →
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}

              {pastEvents.length > 0 && (
                <>
                  <h3 className="text-2xl md:text-3xl font-bold mt-8">📆 Événements passés</h3>
                  <div className="space-y-4">
                    {pastEvents.map(event => (
                      <Link
                        key={event.id}
                        href={`/events/${event.slug}`}
                        className="group block bg-white/5 border border-white/10 hover:border-cyan-500/30 rounded-lg overflow-hidden transition-all opacity-60 hover:opacity-80"
                      >
                        <div className="flex flex-col sm:flex-row">
                          {event.image && (
                            <div className="relative w-full sm:w-32 md:w-40 h-48 sm:h-auto overflow-hidden bg-white/5 flex-shrink-0">
                              <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <span className="text-white/80 font-bold text-xs">Passé</span>
                              </div>
                            </div>
                          )}

                          <div className="flex-1 p-4 md:p-6">
                            {event.category && (
                              <p className="text-white/40 text-xs font-bold uppercase tracking-wider mb-2">
                                {event.category}
                              </p>
                            )}
                            
                            <h3 className="text-lg md:text-xl font-bold mb-2">
                              {event.title}
                            </h3>

                            <div className="flex flex-wrap gap-4 text-xs md:text-sm text-white/50">
                              <div className="flex items-center gap-2">
                                <FaCalendar className="flex-shrink-0" />
                                <span>
                                  {new Date(event.date).toLocaleDateString('fr-FR', {
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <FaMapPin className="flex-shrink-0" />
                                <span className="truncate">{event.location}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}