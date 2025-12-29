'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image?: string;
  category: string;
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await supabase
        .from('events')
        .select('*')
        .gte('date', new Date().toISOString())
        .order('date', { ascending: true });

      setEvents(data || []);
      setLoading(false);
    };

    fetchEvents();
  }, []);

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Événements
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Nos
            <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              événements
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            Découvrez tous nos événements, concerts et activations à venir
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          
          {loading ? (
            <div className="text-center py-24">
              <p className="text-white/60">Chargement des événements...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 mb-4 text-lg">Aucun événement prévu pour le moment</p>
              <p className="text-white/40">Revenez bientôt pour découvrir nos prochains événements 🎉</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {events.map(event => (
                <div
                  key={event.id}
                  className="group h-full flex flex-col bg-white/5 border border-white/10 hover:border-white/30 rounded-lg overflow-hidden transition-all duration-300 hover:bg-white/[0.08]"
                >
                  {/* Image */}
                  {event.image && (
                    <div className="relative h-56 bg-white/10 overflow-hidden">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    {event.category && (
                      <span className="inline-block bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 text-xs font-bold px-3 py-1.5 rounded-full mb-3 w-fit">
                        {event.category}
                      </span>
                    )}

                    <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {event.title}
                    </h3>

                    <p className="text-white/60 text-sm mb-6 line-clamp-2 flex-1">
                      {event.description}
                    </p>

                    {/* Event Details */}
                    <div className="space-y-3 text-sm text-white/60 mb-6 border-t border-white/10 pt-4">
                      <div className="flex items-start gap-3">
                        <span className="text-lg">📅</span>
                        <div className="flex-1">
                          <p className="font-medium text-white/80">
                            {new Date(event.date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                          <p className="text-xs text-white/50">
                            {new Date(event.date).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-lg">📍</span>
                        <p className="flex-1">{event.location}</p>
                      </div>
                    </div>

                    {/* CTA */}
                    <button className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105">
                      Plus d'infos →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}