"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAdmin } from "@/lib/hooks/useAdmin";

type Stats = {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const { isAdmin, loading } = useAdmin();
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalUsers: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, loading, router]);

  useEffect(() => {
    if (isAdmin) fetchStats();
  }, [isAdmin]);

  const fetchStats = async () => {
    const supabase = createClient();

    const { count: ordersCount, data: orders } = await supabase
      .from("orders")
      .select("total_amount", { count: "exact" });

    const totalRevenue =
      orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

    const { count: productsCount } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });

    const { count: usersCount } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    setStats({
      totalOrders: ordersCount || 0,
      totalRevenue,
      totalProducts: productsCount || 0,
      totalUsers: usersCount || 0,
    });

    setLoadingStats(false);
  };

  if (loading || !isAdmin) {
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
            Tableau de<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              bord
            </span>
          </h1>
          <p className="text-xl text-white/60 mb-8">
            Gestion complète de Big Factory
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          {/* Back Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard client</span>
          </Link>

          {/* Stats Cards */}
          <div className="mb-16">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Vue d'ensemble</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Commandes */}
              <Link href="/admin/orders" className="group">
                <div className="cursor-pointer bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-8 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">Commandes</p>
                      <p className="text-4xl font-bold text-white">{loadingStats ? "—" : stats.totalOrders}</p>
                    </div>
                    <svg className="w-10 h-10 text-cyan-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <p className="text-white/50 text-sm">Total des commandes</p>
                </div>
              </Link>

              {/* Revenus */}
              <Link href="/admin/orders" className="group">
                <div className="cursor-pointer bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 rounded-lg p-8 backdrop-blur-sm hover:border-green-500/50 transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-2">Revenus</p>
                      <p className="text-4xl font-bold text-white">{loadingStats ? "—" : `${(stats.totalRevenue / 1000).toFixed(1)}k`}€</p>
                    </div>
                    <svg className="w-10 h-10 text-green-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-white/50 text-sm">Chiffre d'affaires total</p>
                </div>
              </Link>

              {/* Produits */}
              <Link href="/admin/products" className="group">
                <div className="cursor-pointer bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 rounded-lg p-8 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-purple-400 text-xs font-bold uppercase tracking-wider mb-2">Produits</p>
                      <p className="text-4xl font-bold text-white">{loadingStats ? "—" : stats.totalProducts}</p>
                    </div>
                    <svg className="w-10 h-10 text-purple-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <p className="text-white/50 text-sm">Produits actifs</p>
                </div>
              </Link>

              {/* Utilisateurs */}
              <Link href="/admin/users" className="group">
                <div className="cursor-pointer bg-gradient-to-br from-orange-600/20 to-orange-800/20 border border-orange-500/30 rounded-lg p-8 backdrop-blur-sm hover:border-orange-500/50 transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-orange-400 text-xs font-bold uppercase tracking-wider mb-2">Utilisateurs</p>
                      <p className="text-4xl font-bold text-white">{loadingStats ? "—" : stats.totalUsers}</p>
                    </div>
                    <svg className="w-10 h-10 text-orange-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <p className="text-white/50 text-sm">Clients inscrits</p>
                </div>
              </Link>

            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-8 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold uppercase tracking-wider">Accès rapide</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Produits */}
            <Link href="/admin/products" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Produits</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer le catalogue</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">📦</span>
                </div>
                <p className="text-white/50 text-sm">Ajouter, modifier ou supprimer des produits</p>
              </div>
            </Link>

            {/* Commandes */}
            <Link href="/admin/orders" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Commandes</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer les ventes</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🛍️</span>
                </div>
                <p className="text-white/50 text-sm">Voir et gérer toutes les commandes</p>
              </div>
            </Link>

            {/* Blog */}
            <Link href="/admin/blog" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Blog</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer les articles</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">📝</span>
                </div>
                <p className="text-white/50 text-sm">Créer et publier des articles</p>
              </div>
            </Link>

            {/* Artistes */}
            <Link href="/admin/artists" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Artistes</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer les profils</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🎤</span>
                </div>
                <p className="text-white/50 text-sm">Ajouter et gérer les artistes</p>
              </div>
            </Link>

            {/* Collaborations */}
            <Link href="/admin/collaborations" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Collaborations</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer les partenaires</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">🤝</span>
                </div>
                <p className="text-white/50 text-sm">Ajouter et gérer les collaborations</p>
              </div>
            </Link>

            {/* Événements */}
            <Link href="/admin/events" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Événements</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer le calendrier</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">📅</span>
                </div>
                <p className="text-white/50 text-sm">Ajouter et gérer les événements</p>
              </div>
            </Link>

            {/* Utilisateurs */}
            <Link href="/admin/users" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Utilisateurs</h3>
                    <p className="text-white/60 text-sm mt-1">Gérer les comptes</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">👥</span>
                </div>
                <p className="text-white/50 text-sm">Ajouter, modifier ou supprimer</p>
              </div>
            </Link>

            {/* Avis clients */}
            <Link href="/admin/reviews" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Avis clients</h3>
                    <p className="text-white/60 text-sm mt-1">Modération</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">⭐</span>
                </div>
                <p className="text-white/50 text-sm">Approuver ou rejeter les avis</p>
              </div>
            </Link>

            {/* Paramètres */}
            <Link href="/admin/settings" className="group">
              <div className="h-full bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/30 hover:bg-white/[0.08] rounded-lg p-8 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Paramètres</h3>
                    <p className="text-white/60 text-sm mt-1">Configuration</p>
                  </div>
                  <span className="text-3xl group-hover:scale-110 transition-transform">⚙️</span>
                </div>
                <p className="text-white/50 text-sm">Modifier les paramètres globaux</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}