'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { FaCalendar, FaMapPin, FaUsers, FaExternalLinkAlt, FaClock, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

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
  created_at: string;
  updated_at: string;
  event_links: EventLink[];
};

export default function EventPage() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params?.slug === 'string' ? params.slug : (params?.slug as any)?.[0];

  const supabase = createClient();
  const [event, setEvent] = useState<Event | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [sliderIndex, setSliderIndex] = useState(0);

  useEffect(() => {
    if (slug) {
      fetchEvent();
    }
  }, [slug]);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      // Fetch current event
      const { data, error } = await supabase
        .from('events')
        .select('*, event_links(*)')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error || !data) {
        setNotFound(true);
        return;
      }

      setEvent(data as Event);

      // Fetch upcoming events (excluding current one)
      const { data: upcoming } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'published')
        .neq('slug', slug)
        .gt('date', new Date().toISOString())
        .order('date', { ascending: true })
        .limit(5);

      setUpcomingEvents(upcoming || []);
    } catch (err) {
      console.error('Erreur:', err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const nextEvent = () => {
    setSliderIndex((prev) => (prev + 1) % upcomingEvents.length);
  };

  const prevEvent = () => {
    setSliderIndex((prev) => (prev - 1 + upcomingEvents.length) % upcomingEvents.length);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
        <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/60 text-sm md:text-base">Chargement de l'événement...</p>
          </div>
        </section>
      </main>
    );
  }

  if (notFound || !event) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
        <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 text-center">
          <div className="max-w-md mx-auto">
            <p className="text-4xl mb-4">❌</p>
            <h1 className="text-2xl md:text-3xl font-bold mb-4">Événement non trouvé</h1>
            <p className="text-white/60 mb-8">Cet événement n'existe pas ou n'est pas publié.</p>
            <Link
              href="/events"
              className="inline-block bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              ← Voir tous les événements
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const eventDate = new Date(event.date);
  const isFull = event.registered >= event.capacity;
  const isLiveEvent = eventDate > new Date();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Section with Image */}
      {event.image && (
        <section className="relative w-full h-64 md:h-96 lg:h-[500px] overflow-hidden">
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"></div>
          
          {/* Status Badge on Image */}
          <div className="absolute top-4 md:top-6 right-4 md:right-6">
            {isFull && (
              <span className="inline-block bg-red-600/90 border border-red-400/50 text-white text-xs md:text-sm font-bold px-3 md:px-4 py-1.5 md:py-2 rounded-full">
                ● Événement complet
              </span>
            )}
            {!isLiveEvent && (
              <span className="inline-block bg-gray-600/90 border border-gray-400/50 text-white text-xs md:text-sm font-bold px-3 md:px-4 py-1.5 md:py-2 rounded-full">
                ⏰ Événement passé
              </span>
            )}
          </div>
        </section>
      )}

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/events"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-6 transition-colors group text-sm md:text-base"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Voir tous les événements</span>
          </Link>

          {/* Title Section */}
          <div className="mb-8">
            {event.category && (
              <p className="text-cyan-400 text-xs md:text-sm font-bold uppercase tracking-wider mb-2">
                {event.category}
              </p>
            )}
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              {event.title}
            </h1>
          </div>

          {/* Key Info Grid - 2x2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {/* Date */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <div className="flex items-start gap-3">
                <FaCalendar className="text-cyan-400 text-lg mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-1">Date</p>
                  <p className="text-sm md:text-base font-semibold">
                    {eventDate.toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Time */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <div className="flex items-start gap-3">
                <FaClock className="text-cyan-400 text-lg mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-1">Heure</p>
                  <p className="text-sm md:text-base font-semibold">
                    {eventDate.toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <div className="flex items-start gap-3">
                <FaMapPin className="text-cyan-400 text-lg mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-1">Lieu</p>
                  <p className="text-sm md:text-base font-semibold">{event.location}</p>
                </div>
              </div>
            </div>

            {/* Capacity */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <div className="flex items-start gap-3">
                <FaUsers className="text-cyan-400 text-lg mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-1">Capacité max</p>
                  <p className="text-sm md:text-base font-semibold text-cyan-400">
                    {event.capacity} places
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div className="mb-8">
              <h2 className="text-xl md:text-2xl font-bold mb-4">À propos de cet événement</h2>
              <div className="bg-white/5 border border-white/10 rounded-lg p-6 text-white/80 whitespace-pre-wrap leading-relaxed">
                {event.description}
              </div>
            </div>
          )}

          {/* Event Links */}
          {event.event_links && event.event_links.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl md:text-2xl font-bold mb-4">Liens utiles</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {event.event_links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 rounded-lg px-4 md:px-6 py-3 md:py-4 transition-colors"
                  >
                    <span className="font-semibold text-sm md:text-base">{link.label}</span>
                    <FaExternalLinkAlt className="text-cyan-400 group-hover:translate-x-1 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* CTA Section - Upcoming Events Slider */}
          {isLiveEvent && upcomingEvents.length > 0 && (
            <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-lg p-6 md:p-8 mb-8">
              <h3 className="text-xl md:text-2xl font-bold mb-6">✓ Prochains événements</h3>
              
              <div className="relative">
                {/* Slider */}
                <div className="overflow-hidden">
                  <div 
                    className="transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${sliderIndex * 100}%)` }}
                  >
                    <div className="flex gap-4">
                      {upcomingEvents.map((upEvent) => (
                        <Link
                          key={upEvent.id}
                          href={`/events/${upEvent.slug}`}
                          className="group flex-shrink-0 w-full sm:w-80 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-cyan-400 rounded-lg overflow-hidden transition-all"
                        >
                          {upEvent.image && (
                            <div className="relative w-full h-40 overflow-hidden">
                              <img
                                src={upEvent.image}
                                alt={upEvent.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                          )}
                          <div className="p-4">
                            {upEvent.category && (
                              <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
                                {upEvent.category}
                              </p>
                            )}
                            <h4 className="font-bold text-sm mb-2 line-clamp-2 group-hover:text-cyan-400 transition-colors">
                              {upEvent.title}
                            </h4>
                            <div className="space-y-1 text-xs text-white/70">
                              <div className="flex items-center gap-1">
                                <FaCalendar className="text-cyan-400" />
                                <span>
                                  {new Date(upEvent.date).toLocaleDateString('fr-FR', {
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <FaMapPin className="text-cyan-400" />
                                <span className="truncate">{upEvent.location}</span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                {upcomingEvents.length > 1 && (
                  <div className="flex justify-center gap-3 mt-6">
                    <button
                      onClick={prevEvent}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      title="Événement précédent"
                    >
                      <FaChevronLeft size={18} />
                    </button>
                    <div className="flex items-center gap-2">
                      {upcomingEvents.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setSliderIndex(i)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            i === sliderIndex ? 'bg-cyan-400 w-6' : 'bg-white/30 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      onClick={nextEvent}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      title="Événement suivant"
                    >
                      <FaChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* View More Events */}
          <div className="text-center">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
            >
              ← Retour aux événements
            </Link>
          </div>

        </div>
      </section>

    </main>
  );
}