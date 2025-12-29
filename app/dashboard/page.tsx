'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/auth/login');
        return;
      }

      setUser(user);

      const { data: ordersData } = await supabase
        .from('orders')
        .select('id, total_amount, status')
        .eq('user_id', user.id);

      setOrders(ordersData || []);
      setLoading(false);
    };

    loadDashboard();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const totalOrders = orders.length;
  const ongoingOrders = orders.filter(
    (order) => order.status !== 'delivered'
  ).length;
  const totalSpent = orders.reduce(
    (sum, order) => sum + (order.total_amount || 0),
    0
  );

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen text-white flex items-center justify-center pt-20">
        <div className="text-white/60">Chargement de votre tableau de bord...</div>
      </div>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-16 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Mon compte
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
            Bienvenue<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              {user?.user_metadata?.firstName || user?.email?.split('@')[0]} 👋
            </span>
          </h1>
          
          <p className="text-lg text-white/60 mb-8">
            {user?.email}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          
          {/* Quick Stats */}
          <div className="mb-16">
            <p className="text-white/40 text-sm font-medium mb-6 uppercase tracking-wider">Vue d'ensemble</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-8 backdrop-blur-sm">
                <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3">Commandes totales</p>
                <p className="text-5xl font-bold text-white mb-2">{totalOrders}</p>
                <p className="text-white/50 text-sm">depuis votre inscription</p>
              </div>

              <div className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 border border-orange-500/30 rounded-lg p-8 backdrop-blur-sm">
                <p className="text-orange-400 text-xs font-bold uppercase tracking-wider mb-3">En cours</p>
                <p className="text-5xl font-bold text-white mb-2">{ongoingOrders}</p>
                <p className="text-white/50 text-sm">commandes en préparation</p>
              </div>

              <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 rounded-lg p-8 backdrop-blur-sm">
                <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-3">Total dépensé</p>
                <p className="text-5xl font-bold text-white mb-2">{totalSpent.toFixed(2)}€</p>
                <p className="text-white/50 text-sm">montant total des achats</p>
              </div>

            </div>
          </div>

          {/* Navigation Section */}
          <div className="mb-8 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-medium mb-6 uppercase tracking-wider">Gestion du compte</p>
          </div>

          {/* Navigation Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            
            {/* Commandes */}
            <Link
              href="/dashboard/orders"
              className="group"
            >
              <div className="h-full bg-white/5 border border-white/10 hover:border-white/30 rounded-lg p-8 transition-all duration-300 hover:bg-white/[0.08]">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors">Mes commandes</h3>
                  <span className="text-3xl">📦</span>
                </div>
                <p className="text-white/60 mb-6">Suivez vos commandes en cours, historique et statut de livraison</p>
                <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                  Consulter
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </Link>

            {/* Profil */}
            <Link
              href="/dashboard/profile"
              className="group"
            >
              <div className="h-full bg-white/5 border border-white/10 hover:border-white/30 rounded-lg p-8 transition-all duration-300 hover:bg-white/[0.08]">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors">Mon profil</h3>
                  <span className="text-3xl">👤</span>
                </div>
                <p className="text-white/60 mb-6">Modifiez vos informations personnelles et préférences</p>
                <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                  Accéder
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </Link>

            {/* Adresses */}
            <Link
              href="/dashboard/addresses"
              className="group"
            >
              <div className="h-full bg-white/5 border border-white/10 hover:border-white/30 rounded-lg p-8 transition-all duration-300 hover:bg-white/[0.08]">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors">Mes adresses</h3>
                  <span className="text-3xl">📍</span>
                </div>
                <p className="text-white/60 mb-6">Gérez vos adresses de livraison et adresse par défaut</p>
                <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                  Gérer
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </Link>

            {/* Avis */}
            <Link
              href="/dashboard/reviews"
              className="group"
            >
              <div className="h-full bg-white/5 border border-white/10 hover:border-white/30 rounded-lg p-8 transition-all duration-300 hover:bg-white/[0.08]">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors">Mes avis</h3>
                  <span className="text-3xl">⭐</span>
                </div>
                <p className="text-white/60 mb-6">Consultez et gérez vos avis sur les produits achetés</p>
                <span className="inline-flex items-center text-cyan-400 font-medium group-hover:text-cyan-300 transition-colors">
                  Consulter
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </Link>

          </div>

          {/* Logout Button */}
          <div className="text-center">
            <button
              onClick={handleLogout}
              className="bg-white/5 border border-white/10 hover:border-red-500/50 hover:text-red-400 text-white/70 px-8 py-3 rounded-lg font-medium transition-all duration-300"
            >
              Se déconnecter
            </button>
          </div>

        </div>
      </section>

    </main>
  );
}