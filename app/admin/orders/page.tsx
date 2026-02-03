'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';

type OrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  customer_email: string;
  shipping_name?: string;
  shipping_address?: any;
  billing_address?: any;
  tracking_number?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
};

const STATUS_COLORS = {
  pending: 'bg-yellow-600/20 border-yellow-500/30 text-yellow-400',
  processing: 'bg-blue-600/20 border-blue-500/30 text-blue-400',
  shipped: 'bg-purple-600/20 border-purple-500/30 text-purple-400',
  delivered: 'bg-green-600/20 border-green-500/30 text-green-400',
  cancelled: 'bg-red-600/20 border-red-500/30 text-red-400'
};

const STATUS_LABELS = {
  pending: 'En attente',
  processing: 'En cours de traitement',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée'
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (isAdmin) {
      fetchOrders();
    }
  }, [isAdmin, adminLoading, router]);

  useEffect(() => {
    applyFilters();
  }, [orders, statusFilter, searchTerm]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data as Order[]);
      }
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...orders];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(o =>
        o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.shipping_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Vérification...</p>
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
            <span className="text-cyan-400 text-xs md:text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-3 md:px-4 py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              commandes
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-8">
            {filteredOrders.length} commande{filteredOrders.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/admin"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-8 md:mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {/* Filters Section */}
          <div className="mb-8 md:mb-12 pb-8 md:pb-12 border-b border-white/10">
            <p className="text-white/40 text-xs md:text-sm font-bold mb-4 md:mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Commande #, email, nom..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Statut</label>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="processing">En cours de traitement</option>
                  <option value="shipped">Expédiée</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
            </div>
          </div>

          {/* Orders Table / Cards */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="inline-flex flex-col items-center">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white/60 text-sm">Chargement...</p>
              </div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg">Aucune commande trouvée</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Commande</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Client</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Montant</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredOrders.map(order => (
                      <tr key={order.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="px-6 py-4 font-mono text-cyan-400 font-semibold text-sm">#{order.order_number}</td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-sm">{order.shipping_name || 'N/A'}</div>
                          <div className="text-xs text-white/60">{order.customer_email}</div>
                        </td>
                        <td className="px-6 py-4 font-bold text-cyan-400">{order.total_amount.toFixed(2)}€</td>
                        <td className="px-6 py-4">
                          <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border ${STATUS_COLORS[order.status]}`}>
                            {STATUS_LABELS[order.status]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs md:text-sm text-white/60">
                          {new Date(order.created_at).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="text-cyan-400 hover:text-cyan-300 transition-colors text-xs md:text-sm font-semibold"
                          >
                            Voir →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-mono text-cyan-400 font-semibold text-sm">#{order.order_number}</p>
                        <p className="text-xs text-white/60 mt-1">{order.customer_email}</p>
                      </div>
                      <span className={`inline-block text-xs font-bold px-2 py-1 rounded-full border ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-white/50 mb-1">Montant</p>
                        <p className="font-bold text-cyan-400">{order.total_amount.toFixed(2)}€</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-white/50 mb-1">Date</p>
                        <p className="text-xs text-white/60">{new Date(order.created_at).toLocaleDateString('fr-FR')}</p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors inline-block text-center"
                    >
                      Voir détails
                    </Link>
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